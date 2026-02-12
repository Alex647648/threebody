import React from 'react';
import { useWorldStore } from '@/store/useWorldStore';
import { TECH_TREE } from '@/lib/constants';
import { Beaker, Lock, CheckCircle2, Zap } from 'lucide-react';

export const TechTreePanel: React.FC = () => {
  const { civilization, unlockTech } = useWorldStore();
  const { techPoints, unlockedTechs } = civilization;

  return (
    <div className="bg-[#0f172a]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 overflow-hidden relative group">
      {/* Background Glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500/10 blur-[80px] rounded-full group-hover:bg-cyan-500/20 transition-all duration-700" />
      
      <div className="flex items-center justify-between mb-6 relative">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center text-cyan-400 border border-cyan-500/30">
            <Beaker size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Technology Tree</h3>
            <h2 className="text-xl font-black text-white tracking-tight">技术演化</h2>
          </div>
        </div>
        
        <div className="flex flex-col items-end">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
            <Zap size={14} className="text-cyan-400 fill-cyan-400" />
            <span className="text-cyan-400 font-mono font-bold">{Math.floor(techPoints)}</span>
            <span className="text-[10px] text-cyan-600 font-bold uppercase">TP</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 relative max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {TECH_TREE.map((tech) => {
          const isUnlocked = unlockedTechs.includes(tech.id);
          const canUnlock = !isUnlocked && 
                           techPoints >= tech.cost && 
                           (!tech.requiredTech || unlockedTechs.includes(tech.requiredTech));
          const isLocked = !isUnlocked && !canUnlock;

          return (
            <div 
              key={tech.id}
              className={`
                relative p-4 rounded-xl border transition-all duration-300
                ${isUnlocked 
                  ? 'bg-emerald-500/5 border-emerald-500/30' 
                  : canUnlock 
                    ? 'bg-cyan-500/5 border-cyan-500/30 hover:bg-cyan-500/10 cursor-pointer group/item' 
                    : 'bg-slate-900/50 border-white/5 opacity-60'}
              `}
              onClick={() => canUnlock && unlockTech(tech.id)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold uppercase tracking-wider ${isUnlocked ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {tech.nameEn}
                    </span>
                    {isUnlocked && <CheckCircle2 size={14} className="text-emerald-400" />}
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">{tech.name}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {tech.descriptionEn}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1 italic">
                    {tech.description}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className={`
                    text-[10px] font-mono font-bold px-2 py-1 rounded border
                    ${isUnlocked 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                      : 'bg-slate-800 border-white/10 text-slate-400'}
                  `}>
                    {tech.cost} TP
                  </div>
                  
                  {isLocked && (
                    <div className="p-1.5 bg-slate-800 rounded-lg text-slate-600 border border-white/5">
                      <Lock size={14} />
                    </div>
                  )}
                  
                  {canUnlock && (
                    <button className="px-3 py-1 bg-cyan-500 text-white text-[10px] font-black uppercase rounded hover:bg-cyan-400 transition-colors shadow-[0_0_10px_rgba(6,182,212,0.3)]">
                      Unlock
                    </button>
                  )}
                </div>
              </div>

              {/* Requirement Hint */}
              {tech.requiredTech && !unlockedTechs.includes(tech.requiredTech) && (
                <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2">
                  <Lock size={10} className="text-rose-500" />
                  <span className="text-[10px] text-rose-400 font-bold uppercase tracking-tighter">
                    Requires: {TECH_TREE.find(t => t.id === tech.requiredTech)?.nameEn}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};
