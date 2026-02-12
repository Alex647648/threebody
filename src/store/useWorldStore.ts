
import { create } from 'zustand';
import { GameState, CelestialBody, EraType, AgentStatus, PersonaType, AgentDecisionAction, Agent } from '@/lib/types';
import { getRandomInitialBodies, INITIAL_CIVILIZATION, TECH_TREE } from '@/lib/constants';
import { updatePhysics, checkAndHandleCollisions, calculateSurfaceTemp } from '@/lib/physics/physicsEngine';

export interface GameLog {
  id: string;
  type: 'system' | 'agent' | 'interaction' | 'alert';
  time: string;
  content: string;
}

interface WorldState extends GameState {
  isPaused: boolean;
  isPlanetView: boolean;
  logs: GameLog[];
  setPaused: (paused: boolean) => void;
  setPlanetView: (view: boolean) => void;
  tick: (dt: number) => void;
  reset: () => void;
  updateAgentStatus: (agentId: string, status: AgentStatus) => void;
  applyDecision: (agentId: string, action: AgentDecisionAction, thought: string) => void;
  addLog: (type: GameLog['type'], content: string) => void;
  unlockTech: (techId: string) => boolean;
  syncUserAgent: (user: any) => void;
}

const initialGameState: GameState = {
  epoch: 0,
  era: EraType.STABLE,
  temperature: 20,
  civilization: INITIAL_CIVILIZATION,
  agents: [
    {
      id: 'c1',
      name: '执政官 Alpha',
      persona: PersonaType.SCIENTIST,
      status: AgentStatus.ACTIVE,
      memory: []
    },
    {
      id: 'c2',
      name: '执政官 Beta',
      persona: PersonaType.MILITARY,
      status: AgentStatus.ACTIVE,
      memory: []
    }
  ],
  bodies: getRandomInitialBodies(),
  isExtinguished: false,
  restartCountdown: 60
};

export const useWorldStore = create<WorldState>((set, get) => ({
  ...initialGameState,
  isPaused: false,
  isPlanetView: false,
  logs: [],

  syncUserAgent: (user) => {
    if (!user) return;
    
    set((state) => {
      const hasUserAgent = state.agents.some(a => a.id === 'secondme');
      if (hasUserAgent) return state;

      const userAgent: Agent = {
        id: 'secondme',
        name: user.nickname || '观察者',
        persona: (user.role as PersonaType) || PersonaType.DIPLOMAT,
        status: AgentStatus.ACTIVE,
        memory: []
      };

      // 添加同步成功的系统日志
      setTimeout(() => {
        get().addLog('system', `已建立 Second Me 神经链接：执政官 ${userAgent.name} 已介入。`);
      }, 0);

      return {
        agents: [userAgent, ...state.agents]
      };
    });
  },

  setPaused: (paused) => set({ isPaused: paused }),
  setPlanetView: (view) => set({ isPlanetView: view }),

  addLog: (type, content) => set((state) => ({
    logs: [{
      id: Math.random().toString(36).substring(7),
      type,
      time: new Date().toLocaleTimeString(),
      content
    }, ...state.logs].slice(0, 50)
  })),

  tick: (dt) => {
    const state = get();
    if (state.isPaused || state.isExtinguished) return;

    // 1. Physics Update
    const { bodies: nextBodiesAfterCollision, trisolarisDestroyed } = checkAndHandleCollisions(updatePhysics(state.bodies, dt));
    
    // 2. Temperature Update
    const nextTemp = calculateSurfaceTemp(nextBodiesAfterCollision);
    
    // 3. Era Update (Logic from Legacy App)
    let nextEra = state.era;
    const nextEpoch = state.epoch + 1;
    const trisolaris = nextBodiesAfterCollision.find(b => b.id === 'trisolaris');
    
    // Physics-based Era Determination
    const suns = nextBodiesAfterCollision.filter(b => b.id.startsWith('sun'));
    const distances = trisolaris ? suns.map(s => {
      const dx = s.position.x - trisolaris.position.x;
      const dy = s.position.y - trisolaris.position.y;
      const dz = s.position.z - trisolaris.position.z;
      return Math.sqrt(dx*dx + dy*dy + dz*dz);
    }) : [];
    
    const minDistance = distances.length > 0 ? Math.min(...distances) : 0;
    const maxDistance = distances.length > 0 ? Math.max(...distances) : 0;
    const variance = maxDistance - minDistance;

    // Check for Era change every few steps or on extreme events
    if (trisolaris && (nextEpoch % 60 === 0 || nextTemp > 120 || nextTemp < -60)) {
      const prevEra = state.era;
      // Stable if variance is low AND temperature is moderate
      nextEra = (variance > 150 || nextTemp > 120 || nextTemp < -60 || minDistance < 50) 
        ? EraType.CHAOTIC : EraType.STABLE;
      
      if (nextEra !== prevEra) {
        get().addLog('system', `纪元变更：进入${nextEra === EraType.STABLE ? '恒纪元' : '乱纪元'}。当前气温：${nextTemp.toFixed(1)}°C`);
      }
    } else if (trisolaris && nextEpoch % 300 === 250 && state.civilization.unlockedTechs.includes('astronomy')) {
      // Astronomy Prediction using same physics logic
      const predictedEra = (variance > 150 || nextTemp > 120 || nextTemp < -60 || minDistance < 50) 
        ? EraType.CHAOTIC : EraType.STABLE;
      
      if (predictedEra !== state.era) {
        get().addLog('system', `[天文预警] 观测到引力场剧烈波动。预计即将进入${predictedEra === EraType.STABLE ? '恒纪元' : '乱纪元'}。`);
      }
    } else if (!trisolaris) {
      nextEra = EraType.CHAOTIC;
    }

    // 4. Population & Tech Logic
    const isDehydrated = state.civilization.hydrationLevel < 10;
    const unlocked = state.civilization.unlockedTechs;
    let popChange = 0;
    let techPointGain = 0;

    // Tech Benefits
    const agricultureBonus = unlocked.includes('agriculture') ? 1.5 : 1.0;
    const dehydrationSafety = unlocked.includes('dehydration') ? 0.6 : 1.0;
    const heatResistance = unlocked.includes('materials') ? 0.5 : 1.0;

    if (nextEra === EraType.CHAOTIC && !isDehydrated) {
      // Significantly reduced base loss (from 150k to 5k) to allow reaction time
      popChange = -5000 * dehydrationSafety;
      
      // Extreme heat impact - more gradual
      if (nextTemp > 100) {
        popChange -= (nextTemp - 100) * 500 * heatResistance;
      }
      
      techPointGain = 0.05; // Slow research in chaos
    } else if (nextEra === EraType.STABLE && !isDehydrated) {
      popChange = 12000 * agricultureBonus;
      techPointGain = 0.3; // Faster research in stable era
    }

    // Apply Persona Perks (Simplified)
    state.agents.forEach(agent => {
      if (agent.status === AgentStatus.ACTIVE) {
        if (agent.persona === PersonaType.SCIENTIST) techPointGain *= 1.2;
        if (agent.persona === PersonaType.TYRANT) popChange *= 0.8; // Better control in chaos
      }
    });

    const newTechPoints = state.civilization.techPoints + techPointGain;
    const newPop = Math.max(0, state.civilization.population + popChange);
    
    // Improved Extinction Logic:
    // Only extinguish if population stays at 0 for a while, or if the planet is destroyed.
    // Once extinguished, it stays extinguished until reset.
    const isExtinguished = state.isExtinguished || (newPop <= 0 && state.epoch > 500) || trisolarisDestroyed;

    if (isExtinguished && !state.isExtinguished) {
      const reason = trisolarisDestroyed ? '行星撞毁' : '人口彻底灭绝';
      get().addLog('alert', `文明毁灭：${reason}。文明延续失败。`);
    }

    set({
      epoch: nextEpoch,
      era: nextEra,
      temperature: nextTemp,
      bodies: nextBodiesAfterCollision,
      isExtinguished,
      civilization: {
        ...state.civilization,
        population: newPop,
        techPoints: newTechPoints,
        maxPopulation: Math.max(state.civilization.maxPopulation, newPop),
      }
    });
  },

  unlockTech: (techId) => {
    const state = get();
    const tech = state.civilization.unlockedTechs.find(t => t === techId);
    if (tech) return false;

    const techNode = TECH_TREE.find((t: any) => t.id === techId);
    if (!techNode) return false;

    if (state.civilization.techPoints < techNode.cost) return false;

    if (techNode.requiredTech && !state.civilization.unlockedTechs.includes(techNode.requiredTech)) {
      return false;
    }

    set((state) => ({
      civilization: {
        ...state.civilization,
        techPoints: state.civilization.techPoints - techNode.cost,
        unlockedTechs: [...state.civilization.unlockedTechs, techId],
        techLevel: state.civilization.techLevel + 1
      }
    }));

    get().addLog('system', `技术突破：已成功研发 ${techNode.nameEn} (${techNode.name})。`);
    return true;
  },

  reset: () => {
    set({ ...initialGameState, isPaused: false, logs: [] });
    get().addLog('system', '宇宙重置。新的演化纪元开启。');
  },

  updateAgentStatus: (agentId, status) => set((state) => ({
    agents: state.agents.map(a => a.id === agentId ? { ...a, status } : a)
  })),

  applyDecision: (agentId, action, thought) => {
    const state = get();
    let hydrationLevel = state.civilization.hydrationLevel;
    
    const agent = state.agents.find(a => a.id === agentId);
    if (!agent) return;

    if (action === 'DEHYDRATE') {
      hydrationLevel = 0;
    } else if (action === 'REHYDRATE') {
      hydrationLevel = 100;
    }

    // 只有非共识决策才记录到日志，共识决策会由 AgentBrain 单独记录更详细的内容
    if (!thought.startsWith('[共识决策]')) {
      get().addLog('agent', `${agent.name} (${agent.persona}) 决策：${action}。思考：${thought}`);
    } else {
      get().addLog('interaction', `${agent.name} 发布最终共识：${action}。${thought}`);
    }

    set((state) => ({
      agents: state.agents.map(a => 
        a.id === agentId 
          ? { 
              ...a, 
              lastDecision: { action, thought, reason: '' },
              memory: [...a.memory, `Epoch ${state.epoch}: ${action} because ${thought}`].slice(-10)
            } 
          : a
      ),
      civilization: {
        ...state.civilization,
        hydrationLevel
      }
    }));
  }
}));
