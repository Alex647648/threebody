import React from 'react';
import { useWorldStore } from '@/store/useWorldStore';
import { Target } from 'lucide-react';
import { AgentStatus } from '@/lib/types';

export const CurrentDecisionPanel: React.FC = () => {
  const { agents } = useWorldStore();
  const mainAgent = agents.find(a => a.id === 'c1');
  const lastDecision = mainAgent?.lastDecision;

  return (
    <div className="bg-black/60 backdrop-blur-xl border border-purple-500/20 rounded-xl p-4 shadow-[0_0_30px_rgba(168,85,247,0.1)] w-80 relative overflow-hidden group h-[84px] flex items-center">
      {/* Pulse Effect */}
      <div className="absolute -left-2 -top-2 w-8 h-8 bg-purple-500/10 blur-xl rounded-full animate-pulse"></div>
      
      <div className="flex items-center gap-4 border-r border-purple-500/20 pr-4 shrink-0 h-full">
        <div className="relative">
          <Target size={16} className="text-purple-400" />
          <div className="absolute inset-0 bg-purple-500 blur-sm opacity-20"></div>
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] font-black text-purple-500 uppercase tracking-[0.2em]">ACTIVE DIRECTIVE</span>
          <h3 className="text-[10px] font-bold text-purple-500/40 tracking-tighter uppercase">执行指令</h3>
        </div>
      </div>

      <div className="pl-4 flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <div className="px-2 py-0.5 bg-purple-500/10 border border-purple-500/30 rounded text-[9px] font-black text-purple-400 uppercase tracking-widest font-mono">
            {lastDecision ? lastDecision.action : 'STANDBY'}
          </div>
          <span className="text-[8px] font-bold text-purple-500/30 uppercase tracking-tighter">
            {lastDecision?.action === 'DEHYDRATE' ? '/ 脱水' : lastDecision?.action === 'REHYDRATE' ? '/ 复水' : lastDecision?.action === 'RESEARCH' ? '/ 研究突破' : '/ 待命监控'}
          </span>
        </div>
        
        <p className="text-[9px] text-purple-200/60 font-medium italic leading-tight line-clamp-2">
          "{lastDecision?.thought || 'Systems operational. Scanning environmental stability vectors.'}"
        </p>
      </div>

      <div className="absolute bottom-1 right-2 opacity-10">
        <span className="text-[6px] font-mono tracking-tighter">EXEC_PRIORITY_0</span>
      </div>
    </div>
  );
};
