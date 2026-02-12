import React from 'react';
import { useWorldStore } from '@/store/useWorldStore';
import { EraType } from '@/lib/types';
import { Activity, Thermometer, Globe2, Users, Cpu, Calendar, Zap, User } from 'lucide-react';

export const ContinuumPanel: React.FC<{ user: any }> = ({ user }) => {
  const { era, epoch, temperature } = useWorldStore();

  return (
    <div className="bg-black/80 backdrop-blur-2xl border-b border-cyan-500/30 px-8 py-4 flex items-center justify-between gap-12 shadow-[0_4px_30px_rgba(0,0,0,0.5)] relative overflow-hidden group">
      {/* Animated Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>
      
      {/* Brand Section */}
      <div className="flex items-center gap-6 relative z-10">
        <div className="relative">
          <div className="w-12 h-12 bg-cyan-500/20 border border-cyan-500/40 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
            <Cpu size={24} className="text-cyan-400 animate-pulse" />
          </div>
          <div className="absolute -inset-2 bg-cyan-500 blur-xl opacity-10 animate-pulse"></div>
        </div>
        
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-white tracking-[0.2em] uppercase">Continuum</h1>
            <div className="px-1.5 py-0.5 bg-cyan-500 text-black text-[8px] font-black rounded uppercase tracking-widest">v2.0</div>
          </div>
          <div className="flex items-center gap-2 text-cyan-500/60 text-[10px] font-bold tracking-widest">
            <span>三体模拟器：文明延续</span>
            <span className="w-1 h-1 bg-cyan-500/20 rounded-full"></span>
            <span className="text-[9px] opacity-60 uppercase">OS.TRISOL_v4.2.0</span>
          </div>
        </div>
      </div>

      {/* Main Stats Section */}
      <div className="flex items-center gap-12 relative z-10 bg-white/5 px-8 py-2 rounded-2xl border border-white/5">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={12} className="text-cyan-500/50" />
            <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Temporal Epoch</span>
          </div>
          <span className="text-2xl font-mono font-black text-white tabular-nums tracking-tighter">
            {epoch.toString().padStart(6, '0')}
          </span>
        </div>

        <div className="w-px h-10 bg-white/10"></div>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={12} className="text-amber-500/50" />
            <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Orbital Era</span>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-xl font-black uppercase tracking-widest ${era === EraType.STABLE ? 'text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.3)]' : 'text-rose-500 animate-pulse'}`}>
              {era === EraType.STABLE ? 'STABLE' : 'CHAOTIC'}
            </span>
            <span className="text-[10px] font-bold text-white/20">/ {era === EraType.STABLE ? '恒纪元' : '乱纪元'}</span>
          </div>
        </div>

        <div className="w-px h-10 bg-white/10"></div>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1">
            <Thermometer size={12} className="text-blue-500/50" />
            <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Surface Temp</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className={`text-2xl font-mono font-black tracking-tighter ${temperature > 100 ? 'text-rose-500' : temperature < -50 ? 'text-blue-400' : 'text-cyan-400'}`}>
              {temperature.toFixed(1)}
            </span>
            <span className="text-sm font-bold text-white/20">°C</span>
          </div>
        </div>
      </div>

      {/* User Section */}
      <div className="flex items-center gap-6 relative z-10">
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-black text-cyan-500/50 uppercase tracking-widest">Observer Node</span>
          <span className="text-sm font-bold text-white tracking-tight">{user?.nickname || user?.id || 'GUEST_USER'}</span>
        </div>
        
        <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 p-0.5 group-hover:border-cyan-500 transition-colors duration-500">
          <div className="w-full h-full rounded-full bg-cyan-500/10 flex items-center justify-center overflow-hidden">
            {user?.avatar ? (
              <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
            ) : (
              <User size={20} className="text-cyan-500/50" />
            )}
          </div>
        </div>
        
        <button 
          className="ml-4 px-4 py-2 bg-cyan-500 text-black text-[10px] font-black uppercase rounded-lg hover:bg-cyan-400 transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] active:scale-95"
          onClick={() => window.location.href = user ? '/api/auth/logout' : '/api/auth/login'}
        >
          {user ? 'Second Me / 联动' : 'Connect / 连接'}
        </button>
      </div>
    </div>
  );
};
