import React from 'react';
import { useWorldStore } from '@/store/useWorldStore';
import { Globe2, Play, Pause, RefreshCw, Eye, EyeOff } from 'lucide-react';

export const ControlPanel: React.FC = () => {
  const { isPaused, setPaused, isPlanetView, setPlanetView, reset } = useWorldStore();

  const ControlButton = ({ icon: Icon, onClick, active, title, label }: any) => (
    <div className="group relative flex items-center gap-3">
      <button
        onClick={onClick}
        className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all duration-500 relative overflow-hidden ${
          active 
            ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)] scale-105' 
            : 'bg-black/40 border-white/10 text-white/40 hover:border-cyan-500/30 hover:text-cyan-400 hover:bg-cyan-500/5'
        }`}
        title={title}
      >
        <div className={`absolute inset-0 bg-cyan-500/10 transition-transform duration-700 ${active ? 'translate-y-0' : 'translate-y-full group-hover:translate-y-0'}`}></div>
        <Icon size={16} className="relative z-10" />
      </button>
      
      <div className="flex flex-col opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 pointer-events-none">
        <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">{title}</span>
        <span className="text-[8px] font-bold text-cyan-500/40 tracking-tighter uppercase">{label}</span>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3 bg-black/40 backdrop-blur-md p-2.5 rounded-xl border border-white/10 shadow-2xl">
      <ControlButton 
        icon={isPlanetView ? EyeOff : Eye} 
        onClick={() => setPlanetView(!isPlanetView)}
        active={isPlanetView}
        title="Visual Mode"
        label={isPlanetView ? "Focus: Planet / 聚焦行星" : "Focus: System / 全景视野"}
      />
      <ControlButton 
        icon={isPaused ? Play : Pause} 
        onClick={() => setPaused(!isPaused)}
        active={isPaused}
        title="Timeline"
        label={isPaused ? "State: Paused / 暂停" : "State: Active / 运行中"}
      />
      <ControlButton 
        icon={RefreshCw} 
        onClick={() => reset()}
        title="Reset"
        label="Reboot Simulation / 重启模拟"
      />
    </div>
  );
};
