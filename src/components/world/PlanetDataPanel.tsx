import React from 'react';
import { useWorldStore } from '@/store/useWorldStore';
import { Activity, Globe2 } from 'lucide-react';

export const PlanetDataPanel: React.FC = () => {
  const [mounted, setMounted] = React.useState(false);
  const { bodies, temperature, isPlanetView, setPlanetView } = useWorldStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const planet = bodies.find(b => b.id === 'trisolaris');

  if (!mounted || !planet) return null;

  const handleToggleView = () => {
    setPlanetView(!isPlanetView);
  };

  const suns = bodies.filter(b => b.id.startsWith('sun'));
  const distances = suns.map(sun => {
    const dx = sun.position.x - planet.position.x;
    const dy = sun.position.y - planet.position.y;
    const dz = sun.position.z - planet.position.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  });

  const closestSunDist = distances.length > 0 ? Math.min(...distances) : 0;
  const farthestSunDist = distances.length > 0 ? Math.max(...distances) : 0;
  
  // Stability Index based on distance variance and temperature range
  const distVariance = farthestSunDist - closestSunDist;
  const stabilityIndex = Math.max(0, Math.min(100, 100 - (distVariance / 5) - (Math.abs(temperature - 20) / 2)));

  const velocity = Math.sqrt(
    planet.velocity.x ** 2 + planet.velocity.y ** 2 + planet.velocity.z ** 2
  );

  const Label = ({ children, en }: { children: React.ReactNode; en: string }) => (
    <div className="flex items-center gap-1.5 mb-1">
      <div className="w-1 h-1 bg-cyan-500/40 rounded-full"></div>
      <span className="text-[8px] font-black text-cyan-500/50 uppercase tracking-[0.1em]">{en}</span>
      <span className="text-[8px] font-bold text-cyan-500/20">/ {children}</span>
    </div>
  );

  const Value = ({ children, unit }: { children: React.ReactNode; unit?: string }) => (
    <div className="text-[11px] font-mono font-black text-cyan-400/90 mb-4 flex items-baseline gap-1 bg-cyan-500/5 px-2 py-1.5 rounded border border-cyan-500/10">
      {children}
      {unit && <span className="text-[8px] text-cyan-700 font-bold uppercase tracking-tighter">{unit}</span>}
    </div>
  );

  return (
    <div className="bg-black/60 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-5 w-72 shadow-[0_0_40px_rgba(6,182,212,0.15)] relative overflow-hidden group h-full max-h-[480px] flex flex-col">
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[linear-gradient(rgba(6,182,212,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.2)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
      
      <div className="flex items-center justify-between mb-6 border-b border-cyan-500/20 pb-3 relative z-10">
        <div className="flex items-center gap-3">
          <Globe2 size={18} className="text-cyan-500 animate-pulse" />
          <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.2em]">PLANET DATA / 行星数据</h3>
        </div>
        <button 
          onClick={handleToggleView}
          className={`flex items-center gap-1.5 px-2 py-1 rounded border transition-all ${
            isPlanetView 
              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]' 
              : 'bg-transparent border-cyan-500/30 text-cyan-500/50 hover:border-cyan-500/60'
          }`}
        >
          <div className={`w-1 h-1 rounded-full ${isPlanetView ? 'bg-cyan-400 animate-ping' : 'bg-cyan-500/30'}`}></div>
          <span className="text-[8px] font-black uppercase tracking-tighter">
            {isPlanetView ? 'LOCKED / 已锁定' : 'FOCUS / 锁定视角'}
          </span>
        </button>
      </div>

      <div className="space-y-1 relative z-10 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-2 gap-x-4">
          <div>
            <Label en="Name">名称</Label>
            <Value>{planet.name.toUpperCase()}</Value>
          </div>
          <div>
            <Label en="Type">类型</Label>
            <Value>TERRA</Value>
          </div>
        </div>

        <div>
          <Label en="Velocity">运行速度</Label>
          <Value unit="U/S">{velocity.toFixed(4)}</Value>
        </div>

        <div>
          <Label en="Orbital Pos">轨道坐标</Label>
          <div className="grid grid-cols-3 gap-2">
            <Value unit="X">{planet.position.x.toFixed(1)}</Value>
            <Value unit="Y">{planet.position.y.toFixed(1)}</Value>
            <Value unit="Z">{planet.position.z.toFixed(1)}</Value>
          </div>
        </div>

        <div className="pt-4 border-t border-cyan-500/10 mt-2">
          <Label en="Proximal Sun">最近恒星距</Label>
          <Value unit="U">{closestSunDist.toFixed(2)}</Value>
        </div>

        <div>
          <Label en="Distal Sun">最远恒星距</Label>
          <Value unit="U">{farthestSunDist.toFixed(2)}</Value>
        </div>

        <div>
          <Label en="Solar Nodes">活跃恒星节点</Label>
          <Value unit="NODES">{suns.length}</Value>
        </div>
        
        <div className="mt-4 p-3 bg-cyan-500/5 rounded border border-cyan-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={12} className="text-cyan-500" />
            <span className="text-[9px] font-black text-cyan-500 uppercase">Stability Index / 稳定性指数</span>
          </div>
          <div className="h-1 bg-cyan-950 rounded-full overflow-hidden">
            <div 
              className="h-full bg-cyan-500 transition-all duration-1000" 
              style={{ width: `${stabilityIndex}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};
