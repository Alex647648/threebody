
import { CelestialBody, Vector3 } from '../types';

const G_REAL = 6.67430e-11;
// Scaling for visual simulation
const G = 0.5; 

// Yoshida 4th Order coefficients
const w1 = 1.35120719196;
const w0 = -1.70241438392;
const c1 = w1 / 2;
const c2 = (w0 + w1) / 2;
const c3 = (w0 + w1) / 2;
const c4 = w1 / 2;
const d1 = w1;
const d2 = w0;
const d3 = w1;

export function computeAccelerations(bodies: CelestialBody[]): Vector3[] {
  const accelerations: Vector3[] = bodies.map(() => ({ x: 0, y: 0, z: 0 }));

  for (let i = 0; i < bodies.length; i++) {
    for (let j = 0; j < bodies.length; j++) {
      if (i === j) continue;

      const dx = bodies[j].position.x - bodies[i].position.x;
      const dy = bodies[j].position.y - bodies[i].position.y;
      const dz = bodies[j].position.z - bodies[i].position.z;
      
      const r2 = dx*dx + dy*dy + dz*dz + 1.0; // Softening to prevent division by zero
      const r = Math.sqrt(r2);
      const force = (G * bodies[j].mass) / r2;

      accelerations[i].x += force * (dx / r);
      accelerations[i].y += force * (dy / r);
      accelerations[i].z += force * (dz / r);
    }
  }
  return accelerations;
}

export function updatePhysics(bodies: CelestialBody[], dt: number): CelestialBody[] {
  const newBodies = bodies.map(b => ({
    ...b,
    position: { ...b.position },
    velocity: { ...b.velocity }
  }));

  // Step 1: Position Update
  for (const b of newBodies) {
    b.position.x += c1 * dt * b.velocity.x;
    b.position.y += c1 * dt * b.velocity.y;
    b.position.z += c1 * dt * b.velocity.z;
  }

  // Step 2: Velocity Update
  let accels = computeAccelerations(newBodies);
  for (let i = 0; i < newBodies.length; i++) {
    newBodies[i].velocity.x += d1 * dt * accels[i].x;
    newBodies[i].velocity.y += d1 * dt * accels[i].y;
    newBodies[i].velocity.z += d1 * dt * accels[i].z;
  }

  // Step 3: Position Update
  for (const b of newBodies) {
    b.position.x += c2 * dt * b.velocity.x;
    b.position.y += c2 * dt * b.velocity.y;
    b.position.z += c2 * dt * b.velocity.z;
  }

  // Step 4: Velocity Update
  accels = computeAccelerations(newBodies);
  for (let i = 0; i < newBodies.length; i++) {
    newBodies[i].velocity.x += d2 * dt * accels[i].x;
    newBodies[i].velocity.y += d2 * dt * accels[i].y;
    newBodies[i].velocity.z += d2 * dt * accels[i].z;
  }

  // Step 5: Position Update
  for (const b of newBodies) {
    b.position.x += c3 * dt * b.velocity.x;
    b.position.y += c3 * dt * b.velocity.y;
    b.position.z += c3 * dt * b.velocity.z;
  }

  // Step 6: Velocity Update
  accels = computeAccelerations(newBodies);
  for (let i = 0; i < newBodies.length; i++) {
    newBodies[i].velocity.x += d3 * dt * accels[i].x;
    newBodies[i].velocity.y += d3 * dt * accels[i].y;
    newBodies[i].velocity.z += d3 * dt * accels[i].z;
  }

  // Step 7: Position Update
  for (const b of newBodies) {
    b.position.x += c4 * dt * b.velocity.x;
    b.position.y += c4 * dt * b.velocity.y;
    b.position.z += c4 * dt * b.velocity.z;
  }

  return newBodies;
}

export function calculateSurfaceTemp(bodies: CelestialBody[]): number {
  const planet = bodies.find(b => b.id === 'trisolaris');
  if (!planet) return 0; // Return 0 if Trisolaris is not found

  let totalFlux = 0;
  for (const sun of bodies) {
    if (sun.id === 'trisolaris') continue;

    const dx = sun.position.x - planet.position.x;
    const dy = sun.position.y - planet.position.y;
    const dz = sun.position.z - planet.position.z;
    const dist2 = dx*dx + dy*dy + dz*dz;
    
    totalFlux += (sun.mass * 20) / (dist2 + 5);
  }

  return Math.round(totalFlux * 100 - 60);
}

// Returned object now includes a flag for Trisolaris destruction
export function checkAndHandleCollisions(bodies: CelestialBody[]): { bodies: CelestialBody[], trisolarisDestroyed: boolean } {
  let workingBodies = [...bodies]; // Use a mutable copy for modifications
  const bodiesToRemove = new Set<string>();
  let trisolarisLost = false;

  for (let i = 0; i < workingBodies.length; i++) {
    if (bodiesToRemove.has(workingBodies[i].id)) continue; // Skip if already marked for removal

    for (let j = i + 1; j < workingBodies.length; j++) {
      if (bodiesToRemove.has(workingBodies[j].id)) continue; // Skip if already marked for removal

      const body1 = workingBodies[i];
      const body2 = workingBodies[j];

      const dx = body2.position.x - body1.position.x;
      const dy = body2.position.y - body1.position.y;
      const dz = body2.position.z - body1.position.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (distance < body1.radius + body2.radius) {
        // Collision detected!
        let survivor: CelestialBody;
        let absorbed: CelestialBody;
        let survivorIndex: number;
        let absorbedIndex: number;

        // Determine which body survives and which is absorbed
        if (body1.id === 'trisolaris') { // Trisolaris always survives if involved
          survivor = body1;
          absorbed = body2;
          survivorIndex = i;
          absorbedIndex = j;
        } else if (body2.id === 'trisolaris') { // Trisolaris always survives if involved
          survivor = body2;
          absorbed = body1;
          survivorIndex = j;
          absorbedIndex = i;
        } else { // Neither is Trisolaris, merge into the more massive body
          if (body1.mass >= body2.mass) {
            survivor = body1;
            absorbed = body2;
            survivorIndex = i;
            absorbedIndex = j;
          } else {
            survivor = body2;
            absorbed = body1;
            survivorIndex = j;
            absorbedIndex = i;
          }
        }

        // If Trisolaris is the one being absorbed, mark for extinction
        if (absorbed.id === 'trisolaris') {
          trisolarisLost = true;
        }

        // Update survivor properties based on conservation of momentum
        const totalMass = survivor.mass + absorbed.mass;
        survivor.position.x = (survivor.position.x * survivor.mass + absorbed.position.x * absorbed.mass) / totalMass;
        survivor.position.y = (survivor.position.y * survivor.mass + absorbed.position.y * absorbed.mass) / totalMass;
        survivor.position.z = (survivor.position.z * survivor.mass + absorbed.position.z * absorbed.mass) / totalMass;
        survivor.velocity.x = (survivor.velocity.x * survivor.mass + absorbed.velocity.x * absorbed.mass) / totalMass;
        survivor.velocity.y = (survivor.velocity.y * survivor.mass + absorbed.velocity.y * absorbed.mass) / totalMass;
        survivor.velocity.z = (survivor.velocity.z * survivor.mass + absorbed.velocity.z * absorbed.mass) / totalMass;
        survivor.mass = totalMass;
        
        // Update radius based on combined volume (assuming constant density, R = cbrt(V))
        survivor.radius = Math.cbrt(Math.pow(survivor.radius, 3) + Math.pow(absorbed.radius, 3));

        // If Trisolaris was absorbed, the survivor takes its ID and original color
        if (absorbed.id === 'trisolaris' && survivor.id !== 'trisolaris') {
          survivor.id = 'trisolaris';
          survivor.name = 'Trisolaris (Merged)';
          survivor.color = '#00f2ff'; // Trisolaris' original color
        }
        
        bodiesToRemove.add(absorbed.id); // Mark the absorbed body for removal
      }
    }
  }

  // Filter out all bodies that were marked for removal
  return { bodies: workingBodies.filter(body => !bodiesToRemove.has(body.id)), trisolarisDestroyed: trisolarisLost };
}
