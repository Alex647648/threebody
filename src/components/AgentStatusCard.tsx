import { User } from "@prisma/client";
import { User as UserIcon, Shield, Zap, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface AgentStatusCardProps {
  user: User;
  className?: string;
}

export default function AgentStatusCard({ user, className }: AgentStatusCardProps) {
  const roles: Record<string, { label: string; color: string; icon: any }> = {
    diplomat: { label: "外交官", color: "bg-blue-100 text-blue-700 border-blue-200", icon: Shield },
    tyrant: { label: "暴君", color: "bg-red-100 text-red-700 border-red-200", icon: Zap },
    scientist: { label: "科学执政官", color: "bg-purple-100 text-purple-700 border-purple-200", icon: Heart },
    mystic: { label: "神秘主义者", color: "bg-amber-100 text-amber-700 border-amber-200", icon: UserIcon },
  };

  const roleInfo = user.role ? roles[user.role.toLowerCase()] : null;
  const Icon = roleInfo?.icon || UserIcon;

  return (
    <div className={cn("bg-white rounded-xl border border-slate-200 p-5 shadow-sm", className)}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-lg", roleInfo ? roleInfo.color : "bg-slate-100 text-slate-600")}>
            <Icon size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{user.nickname || "未知个体"}</h3>
            <p className="text-xs text-slate-500 font-mono">ID: {user.secondmeUserId.substring(0, 8)}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className={cn(
            "text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider",
            roleInfo ? roleInfo.color : "bg-slate-50 text-slate-400 border-slate-200"
          )}>
            {roleInfo ? roleInfo.label : "待觉醒"}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">生存信条</span>
          <p className="text-sm text-slate-700 italic leading-relaxed">
            "{user.creed || "正在等待智子的启示..."}"
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2">
          <div className="text-center">
            <span className="block text-[10px] text-slate-400 mb-1">健康度</span>
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="bg-green-500 h-full w-[92%]"></div>
            </div>
          </div>
          <div className="text-center">
            <span className="block text-[10px] text-slate-400 mb-1">资源储备</span>
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full w-[45%]"></div>
            </div>
          </div>
          <div className="text-center">
            <span className="block text-[10px] text-slate-400 mb-1">科技贡献</span>
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="bg-blue-500 h-full w-[12%]"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
