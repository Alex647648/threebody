import React from 'react';
import { useWorldStore } from '@/store/useWorldStore';
import { ShieldAlert } from 'lucide-react';
import { AgentStatus, PersonaType } from '@/lib/types';

export const ConsulOperationsPanel: React.FC = () => {
  const { agents } = useWorldStore();
  const activeAgents = agents.filter(a => a.status === AgentStatus.ACTIVE);
  // Prioritize SecondMe agent as main control
  const mainAgent = agents.find(a => a.id === 'secondme') || activeAgents[0] || agents[0];

  const Item = ({ label, labelEn, value, color = 'fuchsia' }: any) => (
    <div className="flex flex-col min-w-[100px]">
      <div className="flex items-center gap-1 mb-1">
        <div className={`w-1 h-1 bg-${color}-500/50 rounded-full`}></div>
        <span className={`text-[8px] font-black text-${color}-500/50 uppercase tracking-widest`}>{labelEn}</span>
        <span className={`text-[8px] font-bold text-${color}-500/20`}>/ {label}</span>
      </div>
      <span className={`text-[11px] font-black text-${color}-400/90 uppercase tracking-tight font-mono bg-${color}-500/5 px-2 py-1 rounded border border-${color}-500/10`}>
        {value}
      </span>
    </div>
  );

  const getPersonaDisplay = (persona?: PersonaType) => {
    if (!persona) return 'NONE';
    const mapping: Record<string, string> = {
      [PersonaType.SCIENTIST]: 'SCIENTIST / 科学',
      [PersonaType.TYRANT]: 'TYRANT / 暴君',
      [PersonaType.MYSTIC]: 'MYSTIC / 神秘',
      [PersonaType.DIPLOMAT]: 'DIPLOMAT / 外交',
      [PersonaType.MILITARY]: 'MILITARY / 军事'
    };
    return mapping[persona] || persona;
  };

  return (
    <div className="bg-black/60 backdrop-blur-xl border border-fuchsia-500/20 rounded-xl p-4 shadow-[0_0_30px_rgba(217,70,239,0.1)] flex items-center gap-8 relative overflow-hidden group h-[84px]">
      {/* Subtle Glow */}
      <div className="absolute -right-4 -top-4 w-16 h-16 bg-fuchsia-500/10 blur-2xl rounded-full transition-all group-hover:bg-fuchsia-500/20"></div>
      
      <div className="flex items-center gap-4 pr-6 border-r border-fuchsia-500/20 shrink-0">
        <div className="relative">
          <ShieldAlert size={24} className="text-fuchsia-500" />
          <div className="absolute inset-0 bg-fuchsia-500 blur-md opacity-20 animate-pulse"></div>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-fuchsia-500 uppercase tracking-[0.2em]">CONSUL OPS</span>
          <span className="text-[9px] font-bold text-fuchsia-500/40 tracking-tighter">执政官状态模块</span>
        </div>
      </div>

      <div className="flex gap-6 overflow-x-auto custom-scrollbar pb-1">
        <Item label="活跃节点" labelEn="ACTIVE NODES" value={activeAgents.length} />
        <Item label="主控标识" labelEn="PRIMARY ID" value={mainAgent?.name || 'NONE'} />
        <Item label="认知模式" labelEn="COG MODE" value={getPersonaDisplay(mainAgent?.persona)} />
        <Item label="连接状态" labelEn="LINK STATUS" value={mainAgent?.status || 'OFFLINE'} color={mainAgent?.status === AgentStatus.ACTIVE ? 'emerald' : 'rose'} />
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          height: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(217, 70, 239, 0.05);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(217, 70, 239, 0.2);
          border-radius: 1px;
        }
      `}</style>
    </div>
  );
};
