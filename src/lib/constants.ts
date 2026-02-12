
import { PersonaType, CelestialBody } from './types';

export const G = 0.5;
export const TICK_RATE = 50; 
export const AGENT_DECISION_COOLDOWN = 45000; 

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
      mass: sunScale * (0.8 + Math.random() * 0.4),
      position: { x: (Math.random() - 0.5) * 250, y: (Math.random() - 0.5) * 250, z: 0 }, 
      velocity: { x: (Math.random() - 0.5) * 0.6, y: (Math.random() - 0.5) * 0.6, z: 0 }, 
      color: '#ffaa00',
      radius: 12 + Math.random() * 5
    },
    {
      id: 'sun3',
      name: 'Gamma',
      mass: sunScale * (0.8 + Math.random() * 0.4),
      position: { x: (Math.random() - 0.5) * 250, y: (Math.random() - 0.5) * 250, z: 0 }, 
      velocity: { x: (Math.random() - 0.5) * 0.6, y: (Math.random() - 0.5) * 0.6, z: 0 }, 
      color: '#ffcc00',
      radius: 12 + Math.random() * 5
    },
    {
      id: 'trisolaris',
      name: 'Trisolaris',
      mass: 0.1,
      position: { x: (Math.random() - 0.5) * 400, y: (Math.random() - 0.5) * 400, z: 0 }, 
      velocity: { x: (Math.random() - 0.5) * 1.5, y: (Math.random() - 0.5) * 1.5, z: 0 }, 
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
  techPoints: 0,
  unlockedTechs: [],
  buildings: [],
  maxPopulation: 30000000,
  maxTech: 0,
  totalEpochs: 0,
  events: []
};

export const TECH_TREE = [
  {
    id: 'agriculture',
    name: '基础农业',
    nameEn: 'Basic Agriculture',
    description: '提高在恒纪元的人口增长率。',
    descriptionEn: 'Increases population growth rate during Stable Eras.',
    cost: 100,
  },
  {
    id: 'dehydration',
    name: '脱水技术',
    nameEn: 'Dehydration Tech',
    description: '减少脱水过程中的人口损耗。',
    descriptionEn: 'Reduces population loss during the dehydration process.',
    cost: 300,
    requiredTech: 'agriculture'
  },
  {
    id: 'astronomy',
    name: '基础天文学',
    nameEn: 'Basic Astronomy',
    description: '初步预测乱纪元的到来。',
    descriptionEn: 'Enables early prediction of Chaotic Eras.',
    cost: 500,
    requiredTech: 'dehydration'
  },
  {
    id: 'materials',
    name: '耐高温材料',
    nameEn: 'Heat-Resistant Materials',
    description: '提高文明在极端高温下的存活率。',
    descriptionEn: 'Improves civilization survival rate under extreme heat.',
    cost: 1000,
    requiredTech: 'astronomy'
  },
  {
    id: 'broadcasting',
    name: '宇宙广播',
    nameEn: 'Cosmic Broadcasting',
    description: '向宇宙广播坐标的能力。',
    descriptionEn: 'Ability to broadcast coordinates to the universe.',
    cost: 5000,
    requiredTech: 'materials'
  }
];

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
