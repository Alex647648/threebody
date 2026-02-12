
export enum EraType {
  STABLE = 'STABLE',
  CHAOTIC = 'CHAOTIC'
}

export enum AgentStatus {
  ACTIVE = 'ACTIVE',
  DEHYDRATED = 'DEHYDRATED',
  DEAD = 'DEAD'
}

export enum PersonaType {
  SCIENTIST = 'Scientist',
  TYRANT = 'Tyrant',
  MYSTIC = 'Mystic',
  DIPLOMAT = 'Diplomat'
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface CelestialBody {
  id: string;
  name: string;
  mass: number;
  position: Vector3;
  velocity: Vector3;
  color: string;
  radius: number;
}

export interface CivilizationState {
  population: number;
  hydrationLevel: number;
  foodStock: number;
  techLevel: number;
  techEra: number;
  buildings: string[];
  maxPopulation: number;
  maxTech: number;
  totalEpochs: number;
  events: string[];
}

export interface AgentDecision {
  thought: string;
  action: 'DEHYDRATE' | 'REHYDRATE' | 'BUILD' | 'RESEARCH' | 'IDLE';
  reason: string;
}

// Add a type alias for AgentDecision's action property for easier validation
export type AgentDecisionAction = AgentDecision['action'];

export interface Agent {
  id: string;
  name: string;
  persona: PersonaType;
  status: AgentStatus;
  memory: string[];
  lastDecision?: AgentDecision;
}

export interface GameState {
  epoch: number;
  era: EraType;
  temperature: number;
  civilization: CivilizationState;
  agents: Agent[];
  bodies: CelestialBody[];
  isExtinguished: boolean;
  restartCountdown: number;
  summary?: string;
}