
import { PersonaType, CelestialBody, EraType, AgentStatus } from './types';

export const G = 0.5;
export const TICK_RATE = 50; 
export const AGENT_DECISION_COOLDOWN = 45000; // Increased to 45s to stay safe with API quotas

export function getRandomInitialBodies(): CelestialBody[] {
  const sunScale = 100 + Math.random() * 50;
  return [
    {
      id: 'sun1',
      name: 'Alpha',
      mass: sunScale,
      position: { x: (Math.random() - 0.5) * 250, y: (Math.random() - 0.5) * 250, z: 0 }, 
      velocity: { x: (Math.random() - 0.5) * 0.6, y: (Math.random() - 0.5) * 0.6, z: 0 }, 
      color: '#ff4d00',
      radius: 12 + Math.random() * 5
    },
    {
      id: 'sun2',
      name: 'Beta',
      mass: sunScale,
      position: { x: (Math.random() - 0.5) * 250, y: (Math.random() - 0.5) * 250, z: 0 },
      velocity: { x: (Math.random() - 0.5) * 0.6, y: (Math.random() - 0.5) * 0.6, z: 0 },
      color: '#ffcc00',
      radius: 12 + Math.random() * 5
    },
    {
      id: 'sun3',
      name: 'Gamma',
      mass: sunScale,
      position: { x: (Math.random() - 0.5) * 250, y: (Math.random() - 0.5) * 250, z: 0 },
      velocity: { x: (Math.random() - 0.5) * 0.6, y: (Math.random() - 0.5) * 0.6, z: 0 },
      color: '#00ff88',
      radius: 12 + Math.random() * 5
    },
    {
      id: 'trisolaris',
      name: 'Trisolaris',
      mass: 0.1,
      position: { x: 0, y: 0, z: 0 },
      velocity: { x: 0.1, y: 0.1, z: 0 },
      color: '#00f2ff',
      radius: 4
    }
  ];
}

export const INITIAL_CIVILIZATION = {
  population: 30000000,
  hydrationLevel: 100,
  foodStock: 1000,
  techLevel: 0,
  techEra: 0,
  buildings: [],
  maxPopulation: 30000000,
  maxTech: 0,
  totalEpochs: 0,
  events: []
};

export const PERSONA_CONFIGS = {
  [PersonaType.SCIENTIST]: {
    prompt: "Scientific Consul (科学执政官). Focus on data and survival via logic.",
    perks: "Research bonus: +20% / 科技研发加成: +20%"
  },
  [PersonaType.TYRANT]: {
    prompt: "Tyrant Consul (暴君执政官). Authoritarian control, survival at any cost.",
    perks: "Resource efficiency / 资源利用效率加成"
  },
  [PersonaType.MYSTIC]: {
    prompt: "Mystic Consul (神秘主义者). Relies on intuition and cosmic signs.",
    perks: "Stability bonus / 社会稳定性加成"
  },
  [PersonaType.DIPLOMAT]: {
    prompt: "Diplomat Consul (外交官). Balanced and focused on external broadcasting.",
    perks: "Broadcast speed bonus / 广播速度加成"
  }
};
