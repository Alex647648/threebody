import React from 'react';
import { useWorldStore } from '@/store/useWorldStore';
import { Terminal } from 'lucide-react';
import { AgentStatus } from '@/lib/types';

export const AgentThoughtsPanel: React.FC = () => {
  const { agents } = useWorldStore();
  // Prioritize SecondMe agent, fallback to consensus proxy (c1)
  const mainAgent = agents.find(a => a.id === 'secondme') || agents.find(a => a.id === 'c1');
  const lastDecision = mainAgent?.lastDecision;
  const thought = lastDecision?.thought || '';

  return (
    <div className="bg-black/80 backdrop-blur-2xl border border-cyan-500/20 rounded-xl p-4 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
      {/* Glitch Effect Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] group-hover:opacity-[0.05] transition-opacity bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      
      <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2 relative z-10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Terminal size={20} className="text-cyan-500" />
            <div className="absolute -inset-1 bg-cyan-500 blur-sm opacity-20 animate-pulse"></div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
                {mainAgent?.id === 'secondme' ? 'SECOND ME LINK ACTIVE' : 'NEURAL LINK ESTABLISHED'}
              </span>
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
            </div>
            <h3 className="text-[11px] font-bold text-cyan-400 tracking-tighter uppercase">
              {mainAgent?.id === 'secondme' ? `${mainAgent.name}'S COGNITION CHAIN` : 'CONSUL COGNITION CHAIN'} / 思维链
            </h3>
          </div>
        </div>
        
        <div className="flex items-center gap-6 font-mono text-[9px] text-white/20">
          <div className="flex flex-col items-end">
            <span>SYNC_RATE</span>
            <span className="text-cyan-500/50">98.4%</span>
          </div>
          <div className="flex flex-col items-end">
            <span>LATENCY</span>
            <span className="text-cyan-500/50">12ms</span>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        {thought ? (
          <div className="font-mono text-[11px] leading-relaxed space-y-2 max-h-32 overflow-y-auto custom-scrollbar pr-4">
            {thought.split('. / ').map((segment, idx) => {
              const isLast = idx === thought.split('. / ').length - 1;
              return (
                <div key={idx} className="flex gap-4 group/line">
                  <span className="text-cyan-500/30 text-xs mt-1 shrink-0 font-bold">[{idx.toString().padStart(2, '0')}]</span>
                  <p className={`
                    ${idx % 2 === 0 ? 'text-cyan-100/90' : 'text-cyan-400/80 italic'}
                    ${isLast ? 'border-r-2 border-cyan-500 animate-pulse pr-1' : ''}
                  `}>
                    {segment}{!isLast && '.'}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 gap-4 opacity-30">
            <div className="flex gap-1">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-1 h-4 bg-cyan-500 animate-[bounce_1s_infinite]" style={{ animationDelay: `${i * 0.1}s` }}></div>
              ))}
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-cyan-500">Initializing Cognition Link...</span>
          </div>
        )}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(6, 182, 212, 0.2);
          border-radius: 2px;
        }
      `}</style>
    </div>
  );
};
