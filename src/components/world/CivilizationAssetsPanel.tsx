import React from 'react';
import { useWorldStore } from '@/store/useWorldStore';
import { Users, Droplets, Zap } from 'lucide-react';

export const CivilizationAssetsPanel: React.FC = () => {
  const [mounted, setMounted] = React.useState(false);
  const { civilization } = useWorldStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const AssetRow = ({ icon: Icon, label, labelEn, value, color = 'cyan' }: any) => (
    <div className="flex items-center justify-between gap-6 mb-2 group/row">
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 mb-0.5">
          <div className={`w-1 h-1 bg-${color}-500/50 rounded-full group-hover/row:scale-150 transition-transform`}></div>
          <span className={`text-[7px] font-black text-${color}-500/50 uppercase tracking-[0.2em]`}>{labelEn}</span>
        </div>
        <span className="text-[9px] font-bold text-slate-500 tracking-tighter">/ {label}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex flex-col items-end">
          <span className={`text-sm font-mono font-black text-${color}-400 leading-none`}>{value}</span>
          <div className={`w-12 h-0.5 bg-${color}-500/10 mt-1 overflow-hidden`}>
            <div className={`h-full bg-${color}-500/40 w-2/3 group-hover/row:w-full transition-all duration-700`}></div>
          </div>
        </div>
        <div className={`w-6 h-6 rounded-lg bg-${color}-500/5 border border-${color}-500/10 flex items-center justify-center text-${color}-500/50 group-hover/row:text-${color}-400 group-hover/row:border-${color}-500/30 transition-all`}>
          <Icon size={12} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-black/60 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4 min-w-[280px] shadow-[0_0_40px_rgba(6,182,212,0.1)] relative overflow-hidden group h-[84px] flex items-center">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/5 blur-3xl rounded-full"></div>
      
      <div className="flex items-center gap-4 border-r border-cyan-500/10 pr-4 shrink-0 h-full">
        <div className="flex flex-col">
          <span className="text-[9px] font-black text-cyan-500 uppercase tracking-[0.3em]">ASSETS</span>
          <h3 className="text-[10px] font-bold text-cyan-400/40 tracking-tighter uppercase">文明资产</h3>
        </div>
      </div>
      
      <div className="pl-4 flex-1 flex gap-4 overflow-x-auto custom-scrollbar no-scrollbar-h">
        <AssetRow 
          icon={Users} 
          label="存活人口" 
          labelEn="POPULATION" 
          value={civilization.population.toLocaleString()} 
        />
        <AssetRow 
          icon={Droplets} 
          label="水分储备" 
          labelEn="HYDRATION" 
          value={`${civilization.hydrationLevel}%`} 
          color="blue"
        />
        <AssetRow 
          icon={Zap} 
          label="科技等级" 
          labelEn="TECH" 
          value={`LVL ${civilization.techLevel}`} 
          color="amber"
        />
      </div>

      <style jsx>{`
        .no-scrollbar-h::-webkit-scrollbar {
          height: 0px;
          display: none;
        }
      `}</style>
    </div>
  );
};
