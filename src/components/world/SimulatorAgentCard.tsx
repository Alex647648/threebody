'use client';

import { Agent, PersonaType, AgentStatus } from '@/lib/types';
import { User as UserIcon, Shield, Zap, Heart, Microscope } from "lucide-react";
import { cn } from "@/lib/utils";

interface SimulatorAgentCardProps {
  agent: Agent;
  className?: string;
}

export default function SimulatorAgentCard({ agent, className }: SimulatorAgentCardProps) {
  const roles: Record<string, { label: string; color: string; icon: any }> = {
    [PersonaType.DIPLOMAT]: { label: "DIPLOMAT / 外交官", color: "bg-blue-500/10 text-blue-400 border-blue-500/20", icon: Shield },
    [PersonaType.TYRANT]: { label: "TYRANT / 暴君", color: "bg-red-500/10 text-red-400 border-red-500/20", icon: Zap },
    [PersonaType.SCIENTIST]: { label: "SCIENTIST / 科学执政官", color: "bg-purple-500/10 text-purple-400 border-purple-500/20", icon: Heart },
    [PersonaType.MYSTIC]: { label: "MYSTIC / 神秘主义者", color: "bg-amber-500/10 text-amber-400 border-amber-500/20", icon: UserIcon },
    [PersonaType.MILITARY]: { label: "COMMANDER / 统帅", color: "bg-slate-500/10 text-slate-400 border-slate-500/20", icon: Microscope },
  };

  const roleInfo = roles[agent.persona];
  const Icon = roleInfo?.icon || UserIcon;

  return (
    <div className={cn("bg-slate-900/40 backdrop-blur-xl rounded-[1.5rem] border border-white/5 p-5 shadow-2xl hover:border-white/10 transition-all group", className)}>
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-4">
          <div className={cn("p-2.5 rounded-xl border transition-all shadow-lg", roleInfo ? roleInfo.color : "bg-white/5 text-white/40 border-white/5")}>
            <Icon size={20} />
          </div>
          <div>
            <h3 className="font-black text-white tracking-tight">{agent.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <div className={cn("w-1.5 h-1.5 rounded-full", agent.status === AgentStatus.ACTIVE ? "bg-green-500 animate-pulse" : "bg-red-500")}></div>
              <p className="text-[10px] text-white/30 font-black uppercase tracking-widest">{agent.status}</p>
            </div>
          </div>
        </div>
        <span className={cn(
          "text-[8px] font-black px-2.5 py-1 rounded-full border uppercase tracking-[0.15em] shadow-sm",
          roleInfo ? roleInfo.color : "bg-white/5 text-white/40 border-white/10"
        )}>
          {roleInfo ? roleInfo.label : agent.persona}
        </span>
      </div>

      <div className="space-y-4">
        {agent.lastDecision && (
          <div className="bg-white/5 rounded-xl p-3 border border-white/5 group-hover:border-white/10 transition-colors">
            <span className="text-[8px] text-cyan-400 font-black uppercase tracking-[0.2em] mb-2 block">LATEST DIRECTIVE / 最新决策: {agent.lastDecision.action}</span>
            <p className="text-xs text-white/80 leading-relaxed font-medium">
              {agent.lastDecision.thought}
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-white/5">
          <span className="block text-[8px] text-white/20 mb-3 uppercase font-black tracking-[0.2em]">SYNAPTIC MEMORY / 近期记忆</span>
          <div className="space-y-2">
            {agent.memory.slice(-3).map((m, i) => (
              <div key={i} className="flex gap-2 items-start group/memory">
                <div className="w-1 h-1 rounded-full bg-white/10 mt-1.5 group-hover/memory:bg-cyan-500 transition-colors" />
                <p className="text-[10px] text-white/40 leading-relaxed group-hover/memory:text-white/60 transition-colors line-clamp-2">
                  {m}
                </p>
              </div>
            ))}
            {agent.memory.length === 0 && <p className="text-[10px] text-white/10 font-black uppercase tracking-widest italic">No cognitive data...</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
