'use client';

import React from 'react';
import { useWorldStore } from "@/store/useWorldStore";
import { EraType } from '@/lib/types';
import {
  Skull
} from 'lucide-react';
import { WorldController } from "@/components/world/WorldController";
import { AgentBrain } from "@/components/world/AgentBrain";
import { TechTreePanel } from "@/components/world/TechTreePanel";
import ThreeScene from "@/components/world/ThreeScene";
import { ContinuumPanel } from "@/components/world/ContinuumPanel";
import { PlanetDataPanel } from "@/components/world/PlanetDataPanel";
import { CivilizationAssetsPanel } from "@/components/world/CivilizationAssetsPanel";
import { ConsulOperationsPanel } from "@/components/world/ConsulOperationsPanel";
import { CurrentDecisionPanel } from "@/components/world/CurrentDecisionPanel";
import { ConsulFeedPanel } from "@/components/world/ConsulFeedPanel";
import { AgentThoughtsPanel } from "@/components/world/AgentThoughtsPanel";
import { ControlPanel } from "@/components/world/ControlPanel";

export default function GameClient({ user }: { user: any }) {
  const [mounted, setMounted] = React.useState(false);
  const { 
    bodies, isPaused, isPlanetView, isExtinguished
  } = useWorldStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <main className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-cyan-500 font-mono animate-pulse">LOADING SIMULATION...</div>
      </main>
    );
  }

  return (
    <main className="fixed inset-0 bg-black text-slate-100 font-sans selection:bg-cyan-500/30 overflow-hidden">
      <WorldController />
      <AgentBrain user={user} />
      
      {/* Background 3D Scene */}
      <div className="absolute inset-0 z-0">
        <ThreeScene bodies={bodies} isPlanetView={isPlanetView} />
      </div>

      {/* UI Overlay - Top */}
      <div className="absolute top-0 left-0 right-0 z-10 pointer-events-auto">
        <ContinuumPanel user={user} />
      </div>

      {/* UI Overlay - Top Area (Consul Operations & Decisions) */}
      <div className="absolute top-28 left-6 right-6 z-10 flex items-start gap-4 pointer-events-none">
        <div className="flex-1 pointer-events-auto min-w-0">
          <ConsulOperationsPanel />
        </div>
        
        <div className="flex-none pointer-events-auto">
          <CurrentDecisionPanel />
        </div>

        <div className="flex-none pointer-events-auto">
          <CivilizationAssetsPanel />
        </div>
      </div>

      {/* UI Overlay - Middle Area (Planet Data & Feed) */}
      <div className="absolute top-[220px] bottom-32 left-6 right-6 z-10 flex items-stretch justify-between pointer-events-none">
        <div className="flex-none pointer-events-auto">
          <PlanetDataPanel />
        </div>

        <div className="flex-none pointer-events-auto">
          <ConsulFeedPanel />
        </div>
      </div>

      {/* UI Overlay - Bottom Left */}
      <div className="absolute left-4 bottom-4 z-10 pointer-events-auto">
        <ControlPanel />
      </div>

      {/* UI Overlay - Bottom Center */}
      <div className="absolute left-1/2 bottom-4 -translate-x-1/2 z-10 w-full max-w-2xl pointer-events-auto">
        <AgentThoughtsPanel />
      </div>

      {/* Tech Tree Toggle - Fixed Position */}
      <div className="absolute right-4 bottom-4 z-20 pointer-events-auto">
        <div className="group relative">
           <div className="absolute -inset-1 bg-cyan-500 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
           <button className="relative px-4 py-2 bg-black border border-cyan-500/30 rounded-lg text-cyan-400 text-[10px] font-black uppercase tracking-widest">
             TECH TREE
           </button>
           <div className="absolute bottom-full right-0 mb-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
             <TechTreePanel />
           </div>
        </div>
      </div>

      {/* Game Over Overlay */}
      {isExtinguished && (
        <div className="absolute inset-0 z-50 bg-red-950/40 backdrop-blur-md flex items-center justify-center pointer-events-auto">
           <div className="text-center p-12 bg-black border border-red-500/50 rounded-3xl shadow-[0_0_50px_rgba(239,68,68,0.2)]">
              <Skull size={64} className="text-red-500 mx-auto mb-6 animate-pulse" />
              <h2 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase">Civilization Extinguished</h2>
              <p className="text-red-200/50 text-sm mb-8 font-bold tracking-widest">文明已终结：三体星系环境已无法承载生命</p>
              <button 
                onClick={() => useWorldStore.getState().reset()}
                className="px-10 py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl font-black uppercase tracking-[0.2em] transition-all"
              >
                Reboot Universe / 重启宇宙
              </button>
           </div>
        </div>
      )}
    </main>
  );
}
