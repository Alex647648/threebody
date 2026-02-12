
'use client';

import { Thermometer, Sun, Activity, Users } from "lucide-react";
import { useWorldStore } from "@/store/useWorldStore";
import { EraType } from "@/lib/types";

export default function PhysicalEnvPanel() {
  const { era, temperature, epoch, civilization, isExtinguished } = useWorldStore();

  return (
    <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] border border-white/5 p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-black text-white flex items-center gap-3 tracking-tight">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
            <Activity size={18} className="text-cyan-400" />
          </div>
          ENVIRONMENTAL METRICS / 环境监测
        </h3>
        <div className="flex items-center gap-2">
           <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Epoch {epoch}</span>
           <div className="w-1 h-1 rounded-full bg-white/20" />
           <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase ${
             era === EraType.CHAOTIC 
               ? "bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse" 
               : "bg-green-500/20 text-green-400 border border-green-500/30"
           }`}>
             {era === EraType.STABLE ? 'STABLE ERA / 恒纪元' : 'CHAOTIC ERA / 乱纪元'}
           </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-colors group">
          <div className="flex items-center gap-2 text-white/40 mb-2 group-hover:text-cyan-400 transition-colors">
            <Thermometer size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Surface Temp / 地表温度</span>
          </div>
          <div className={`text-2xl font-black font-mono tracking-tighter ${temperature > 100 ? 'text-red-500' : temperature < -50 ? 'text-blue-400' : 'text-white'}`}>
            {temperature.toFixed(1)} <span className="text-sm font-light text-white/40">°C</span>
          </div>
          <div className="mt-2 text-[10px] font-bold tracking-widest uppercase opacity-40">
            {temperature > 100 ? 'Extreme Heat Risk' : temperature < -50 ? 'Severe Cold Warning' : 'Thermal Stability'}
          </div>
        </div>

        <div className="p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-colors group">
          <div className="flex items-center gap-2 text-white/40 mb-2 group-hover:text-cyan-400 transition-colors">
            <Sun size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Stellar State / 恒星状态</span>
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {era === EraType.CHAOTIC ? 'UNSTABLE' : 'STABLE'}
          </div>
          <div className="mt-2 text-[10px] font-bold tracking-widest uppercase opacity-40">
            {era === EraType.CHAOTIC ? 'Gravitational Chaos' : 'Regular Orbit'}
          </div>
        </div>

        <div className="p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-colors group">
          <div className="flex items-center gap-2 text-white/40 mb-2 group-hover:text-cyan-400 transition-colors">
            <Users size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Population / 总人口</span>
          </div>
          <div className="text-2xl font-black text-white tracking-tighter font-mono">
            {(civilization.population / 1000000).toFixed(2)} <span className="text-sm font-light text-white/40">M</span>
          </div>
          <div className="mt-2 text-[10px] font-bold tracking-widest uppercase opacity-40">
            Peak: {(civilization.maxPopulation / 1000000).toFixed(2)} M
          </div>
        </div>

        <div className="p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-colors group">
          <div className="flex items-center gap-2 text-white/40 mb-2 group-hover:text-cyan-400 transition-colors">
            <Activity size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">System Status / 系统状态</span>
          </div>
          <div className={`text-2xl font-black tracking-tight ${isExtinguished ? 'text-red-500' : 'text-green-400'}`}>
            {isExtinguished ? 'EXTINCT' : 'SURVIVING'}
          </div>
          <div className="mt-2 text-[10px] font-bold tracking-widest uppercase opacity-40">
            {isExtinguished ? 'Awaiting Reboot' : 'Simulation Nominal'}
          </div>
        </div>
      </div>

      {isExtinguished && (
        <div className="mt-6 p-4 bg-red-600 rounded-lg text-white">
          <div className="flex justify-between items-end mb-2">
            <span className="text-xs font-bold uppercase">文明已毁灭</span>
            <span className="text-2xl font-black font-mono">REBOOTING</span>
          </div>
          <div className="w-full bg-red-800/50 h-1.5 rounded-full">
            <div className="bg-white h-full w-[100%] animate-pulse"></div>
          </div>
        </div>
      )}
    </div>
  );
}
