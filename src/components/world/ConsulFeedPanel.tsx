import React from 'react';
import { useWorldStore } from '@/store/useWorldStore';
import { Radio } from 'lucide-react';

export const ConsulFeedPanel: React.FC = () => {
  const { logs, agents } = useWorldStore();
  const agentLogs = logs.filter(l => l.type === 'agent' || l.type === 'alert' || l.type === 'interaction').slice(0, 20);

  return (
    <div className="bg-black/60 backdrop-blur-xl border border-cyan-500/20 rounded-lg p-4 shadow-[0_0_30px_rgba(6,182,212,0.1)] w-80 h-full max-h-[480px] flex flex-col relative overflow-hidden group">
      {/* Scanning Line Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] z-10 opacity-20"></div>
      
      <div className="flex items-center justify-between mb-4 border-b border-cyan-500/20 pb-2 relative z-20">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]"></div>
          <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.2em]">CONSUL FEED / 监听模块</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[8px] font-mono text-cyan-500/50">LIVE_SYNC</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar relative z-20">
        {agentLogs.length > 0 ? (
          agentLogs.map((log) => {
            const isAlert = log.type === 'alert';
            const isInteraction = log.type === 'interaction';
            
            // Regex for normal agent decision
            const agentMatch = log.content.match(/^(.+?)\s\((.+?)\)\s决策：(.+?)。思考：([\s\S]+)/);
            // Regex for interaction/consensus
            const interactionMatch = log.content.match(/^(.+?)\s发布最终共识：(.+?)。\[共识决策\]\s([\s\S]+)/);
            
            if (interactionMatch) {
              const [, name, action, thought] = interactionMatch;
              return (
                <div key={log.id} className="group/item border-l-2 border-fuchsia-500/50 bg-fuchsia-500/5 pl-3 py-2 transition-all hover:bg-fuchsia-500/10 shadow-[inset_0_0_10px_rgba(217,70,239,0.05)]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-black text-fuchsia-400 uppercase tracking-wider flex items-center gap-1">
                      <Radio size={10} /> {name} <span className="text-[7px] bg-fuchsia-500/20 px-1 rounded text-fuchsia-300">CONSENSUS</span>
                    </span>
                    <span className="text-[8px] font-mono text-fuchsia-500/40">{log.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/30">
                      ACTION: {action}
                    </span>
                  </div>
                  <div className="text-[10px] text-fuchsia-200/70 leading-relaxed font-mono italic">
                    {thought}
                  </div>
                </div>
              );
            }

            if (agentMatch) {
              const [, name, persona, action, thought] = agentMatch;
              const isSecondMe = name === agents.find(a => a.id === 'secondme')?.name;
              
              return (
                <div key={log.id} className={`group/item border-l-2 ${isSecondMe ? 'border-amber-500/50 bg-amber-500/5' : isAlert ? 'border-red-500/50 bg-red-500/5' : 'border-cyan-500/30 bg-cyan-500/5'} pl-3 py-2 transition-all hover:bg-cyan-500/10`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-[9px] font-black ${isSecondMe ? 'text-amber-400' : isAlert ? 'text-red-400' : 'text-cyan-400'} uppercase tracking-wider flex items-center gap-1`}>
                      {isSecondMe && <span className="text-[7px] bg-amber-500/20 px-1 rounded text-amber-300">USER</span>}
                      {name} <span className="text-[8px] opacity-40">[{persona}]</span>
                    </span>
                    <span className="text-[8px] font-mono text-cyan-500/40">{log.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${isSecondMe ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : isAlert ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'}`}>
                      {action}
                    </span>
                  </div>
                  <div className={`text-[10px] ${isSecondMe ? 'text-amber-100/70' : 'text-slate-300/80'} leading-relaxed font-mono line-clamp-3 group-hover/item:line-clamp-none transition-all`}>
                    {thought}
                  </div>
                </div>
              );
            }

            return (
              <div key={log.id} className={`border-l-2 ${isAlert ? 'border-red-500/50 bg-red-500/5' : isInteraction ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-slate-500/20'} pl-3 py-2`}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[9px] font-black ${isAlert ? 'text-red-400' : isInteraction ? 'text-emerald-400' : 'text-slate-500'} uppercase`}>
                    {isAlert ? 'ALERT' : isInteraction ? 'NETWORK' : 'SYSTEM'}
                  </span>
                  <span className="text-[8px] font-mono text-slate-500/40">{log.time}</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {log.content}
                </div>
              </div>
            );
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-4 opacity-20">
            <Radio size={32} className="text-cyan-500 animate-pulse" />
            <div className="text-center">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] block mb-1">Searching Frequency</span>
              <span className="text-[8px] font-mono block">0.00 MHz - NO SIGNAL</span>
            </div>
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
