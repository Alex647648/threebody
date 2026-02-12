
'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CelestialBody } from '@/lib/types';

interface ThreeSceneProps {
  bodies: CelestialBody[];
  isPlanetView?: boolean;
}

export default function ThreeScene({ bodies, isPlanetView = false }: ThreeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bodiesRef = useRef(bodies);
  const isPlanetViewRef = useRef(isPlanetView);
  
  // Update refs when props change
  useEffect(() => {
    bodiesRef.current = bodies;
  }, [bodies]);

  useEffect(() => {
    isPlanetViewRef.current = isPlanetView;
  }, [isPlanetView]);

  const TRAIL_SIZE = 200;
  const CAMERA_INTERPOLATION_FACTOR = 0.05;
  const PLANET_VIEW_DISTANCE = 80;

  const targetCameraPosition = useRef(new THREE.Vector3(0, 200, 300));
  const targetControlsTarget = useRef(new THREE.Vector3(0, 0, 0));

  function generateGlowTexture(color: THREE.Color) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(0.2, `#${color.getHexString()}`);
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    return canvas;
  }

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear existing content
    containerRef.current.innerHTML = '';

    // Initialize Scene
    const width = containerRef.current.clientWidth || window.innerWidth;
    const height = containerRef.current.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(65, width / height, 1, 5000);
    camera.position.copy(targetCameraPosition.current);

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.copy(targetControlsTarget.current);
    controls.update();

    // Internal maps for tracking objects
    const meshes = new Map<string, THREE.Mesh>();
    const lights = new Map<string, THREE.PointLight>();
    const trails = new Map<string, THREE.Points>();
    const trailBuffers = new Map<string, Float32Array>();

    // Center of Mass Marker
    const comGeometry = new THREE.SphereGeometry(2, 16, 16);
    const comMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
    const comMarker = new THREE.Mesh(comGeometry, comMaterial);
    comMarker.visible = false;
    scene.add(comMarker);

    // Ambient Light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);

    // Holographic Grid
    const gridHelper = new THREE.GridHelper(2000, 50, 0x00ffff, 0x003333);
    gridHelper.position.y = -500;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.15;
    scene.add(gridHelper);

    // Starfield
    const starGeo = new THREE.BufferGeometry();
    const starPos = [];
    const starColors = [];
    for (let i = 0; i < 8000; i++) {
      starPos.push((Math.random() - 0.5) * 4000);
      starPos.push((Math.random() - 0.5) * 4000);
      starPos.push((Math.random() - 0.5) * 4000);
      const c = new THREE.Color().setHSL(Math.random(), 0.5, 0.8);
      starColors.push(c.r, c.g, c.b);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({ size: 1.5, vertexColors: true, transparent: true, opacity: 0.6 });
    scene.add(new THREE.Points(starGeo, starMat));

    const animate = () => {
      const frameId = requestAnimationFrame(animate);
      
      const currentBodies = bodiesRef.current;
      const currentIsPlanetView = isPlanetViewRef.current;

      // 1. Sync meshes with bodies
      const currentBodyIds = new Set(currentBodies.map(b => b.id));
      
      // Remove stale bodies
      meshes.forEach((mesh, id) => {
        if (!currentBodyIds.has(id)) {
          scene.remove(mesh);
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach(m => m.dispose());
          else mesh.material.dispose();
          meshes.delete(id);
          const light = lights.get(id);
          if (light) { scene.remove(light); lights.delete(id); }
          const trail = trails.get(id);
          if (trail) { 
            scene.remove(trail); 
            trail.geometry.dispose(); 
            if (Array.isArray(trail.material)) trail.material.forEach(m => m.dispose());
            else trail.material.dispose();
            trails.delete(id); 
            trailBuffers.delete(id); 
          }
        }
      });

      // Update or create bodies
      currentBodies.forEach(body => {
        let mesh = meshes.get(body.id);
        const isSun = body.id.startsWith('sun');
        const isTrisolaris = body.id === 'trisolaris';

        if (!mesh) {
          const geometry = new THREE.SphereGeometry(body.radius, isSun ? 64 : 32, isSun ? 64 : 32);
          const material = new THREE.MeshStandardMaterial({
            color: new THREE.Color(body.color),
            emissive: new THREE.Color(body.color),
            emissiveIntensity: isSun ? 5 : (isTrisolaris ? 1 : 0.2),
            roughness: 0.7,
            metalness: 0.2
          });
          mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);
          meshes.set(body.id, mesh);

          if (isSun || isTrisolaris) {
            const spriteMaterial = new THREE.SpriteMaterial({
              map: new THREE.CanvasTexture(generateGlowTexture(new THREE.Color(body.color))),
              color: new THREE.Color(body.color),
              transparent: true,
              blending: THREE.AdditiveBlending,
              opacity: isSun ? 0.9 : 0.4
            });
            const sprite = new THREE.Sprite(spriteMaterial);
            sprite.scale.set(body.radius * (isSun ? 8 : 4), body.radius * (isSun ? 8 : 4), 1);
            mesh.add(sprite);
          }

          // Trail initialization
          const trailPoints = new Float32Array(TRAIL_SIZE * 3);
          for (let i = 0; i < TRAIL_SIZE; i++) {
            trailPoints[i * 3] = body.position.x;
            trailPoints[i * 3 + 1] = body.position.y;
            trailPoints[i * 3 + 2] = body.position.z;
          }
          trailBuffers.set(body.id, trailPoints);
          
          const trailGeo = new THREE.BufferGeometry();
          trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPoints, 3));
          const trailMat = new THREE.PointsMaterial({
            color: new THREE.Color(body.color),
            size: 1.5,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending
          });
          const trail = new THREE.Points(trailGeo, trailMat);
          scene.add(trail);
          trails.set(body.id, trail);
        }

        mesh.position.set(body.position.x, body.position.y, body.position.z);

        // Update geometry if radius changes
        const currentRadius = (mesh.geometry as THREE.SphereGeometry).parameters.radius;
        if (Math.abs(currentRadius - body.radius) > 0.1) {
          mesh.geometry.dispose();
          mesh.geometry = new THREE.SphereGeometry(body.radius, isSun ? 64 : 32, isSun ? 64 : 32);
          
          // Update sprite scale too
          const sprite = mesh.children.find(c => c instanceof THREE.Sprite) as THREE.Sprite;
          if (sprite) {
            sprite.scale.set(body.radius * (isSun ? 8 : 4), body.radius * (isSun ? 8 : 4), 1);
          }
        }

        const light = lights.get(body.id);
        if (light) light.position.set(body.position.x, body.position.y, body.position.z);

        // Update trails
        const buffer = trailBuffers.get(body.id);
        const trail = trails.get(body.id);
        if (buffer && trail) {
          for (let k = buffer.length - 1; k >= 3; k--) buffer[k] = buffer[k - 3];
          buffer[0] = body.position.x;
          buffer[1] = body.position.y;
          buffer[2] = body.position.z;
          trail.geometry.attributes.position.needsUpdate = true;
        }

        // Camera view logic
        if (currentIsPlanetView && isTrisolaris) {
          targetControlsTarget.current.set(body.position.x, body.position.y, body.position.z);
          targetCameraPosition.current.set(
            body.position.x + PLANET_VIEW_DISTANCE,
            body.position.y + PLANET_VIEW_DISTANCE * 0.5,
            body.position.z + PLANET_VIEW_DISTANCE
          );
        }
      });

      if (!currentIsPlanetView) {
        targetControlsTarget.current.set(0, 0, 0);
        targetCameraPosition.current.set(0, 200, 300);
        comMarker.visible = false;
      } else {
        comMarker.visible = false;
      }

      // Camera and controls lerping
      camera.position.lerp(targetCameraPosition.current, CAMERA_INTERPOLATION_FACTOR);
      controls.target.lerp(targetControlsTarget.current, CAMERA_INTERPOLATION_FACTOR);
      controls.update();
      
      renderer.render(scene, camera);
      (animate as any).frameId = frameId;
    };
    
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame((animate as any).frameId);
      renderer.dispose();
      controls.dispose();
      meshes.forEach(mesh => {
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) mesh.material.forEach(m => m.dispose());
        else mesh.material.dispose();
      });
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full bg-black overflow-hidden" />;
}
