
export enum ProcessStep {
  GOAL_PRECISION = 'Goal Precision',
  ASSUMPTION_EXTRACTION = 'Assumption Extraction',
  FIRST_PRINCIPLE_REDUCTION = 'First-Principle Reduction',
  REBUILDING = 'Rebuilding',
  EXPERIMENT_DESIGN = 'Experiment Design',
  REFLECTION_LOOP = 'Reflection Loop'
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AppState {
  currentStep: ProcessStep;
  messages: Message[];
  isThinking: boolean;
}
