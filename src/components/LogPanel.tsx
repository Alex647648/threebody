import { Terminal, MessageSquare, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorldStore } from "@/store/useWorldStore";

export default function LogPanel() {
  const { logs } = useWorldStore();

  const iconMap = {
    system: Terminal,
    agent: MessageSquare,
    interaction: Info,
    alert: AlertCircle,
  };

  return (
    <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] border border-white/5 p-6 shadow-2xl flex flex-col h-[400px]">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-black text-white flex items-center gap-3 tracking-tight">
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            <Terminal size={18} className="text-white/60" />
          </div>
          EVOLUTION LOGS / 演化日志
        </h3>
        <div className="flex items-center gap-3">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
          <span className="text-[10px] text-white/30 font-black uppercase tracking-widest">Live Monitoring</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {logs.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-white/20 space-y-4">
            <div className="w-12 h-12 rounded-full border border-white/5 flex items-center justify-center animate-pulse">
              <Terminal size={24} strokeWidth={1} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em]">Waiting for transmission...</p>
          </div>
        )}
        {logs.map((log) => {
          const Icon = iconMap[log.type] || Info;
          return (
            <div key={log.id} className="flex gap-4 items-start animate-in fade-in slide-in-from-top-2 duration-500 group">
              <div className={cn(
                "mt-1 p-2 rounded-xl border transition-colors",
                log.type === "alert" ? "bg-red-500/10 text-red-400 border-red-500/20" : 
                log.type === "agent" ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" :
                "bg-white/5 text-white/40 border-white/5 group-hover:border-white/20"
              )}>
                <Icon size={12} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-[10px] font-mono font-bold text-white/20">{log.time}</span>
                  <span className={cn(
                    "text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border",
                    log.type === "alert" ? "bg-red-500/10 text-red-400 border-red-500/20" : 
                    log.type === "agent" ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" :
                    "bg-white/5 text-white/40 border-white/10"
                  )}>
                    {log.type}
                  </span>
                </div>
                <p className={cn(
                  "text-xs leading-relaxed font-medium",
                  log.type === "alert" ? "text-red-200/80" : 
                  log.type === "agent" ? "text-cyan-100/80" :
                  "text-slate-400"
                )}>
                  {log.content}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 pt-6 border-t border-white/5">
        <div className="relative group">
          <input 
            type="text" 
            placeholder="INPUT COMMAND / 观察者指令..." 
            className="w-full pl-5 pr-12 py-3 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-bold tracking-widest uppercase text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500/50 transition-all"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 group-hover:text-cyan-400 transition-colors">
            <MessageSquare size={16} />
          </div>
        </div>
      </div>
    </div>
  );
}
