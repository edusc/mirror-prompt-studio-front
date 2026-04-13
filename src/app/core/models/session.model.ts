import { Persona } from './persona.model';
import { PromptIteration } from './iteration.model';

export type SessionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'paused';
export type SessionMode = 'quick' | 'standard' | 'deep';

export interface PromptSession {
  id: string;
  title: string;
  initialPrompt: string;
  finalPrompt: string | null;
  status: SessionStatus;
  mode: SessionMode;
  maxIterations: number;
  currentIteration: number;
  criticalityLevel: string;
  focusArea: string;
  promptVersions: Array<{ iteration: number; prompt: string; timestamp: string }>;
  personas: Persona[];
  iterations?: PromptIteration[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateSessionDto {
  title: string;
  initialPrompt: string;
  personaIds: string[];
  maxIterations?: number;
  mode?: SessionMode;
  criticalityLevel?: string;
  focusArea?: string;
}

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  pending: 'Pending',
  running: 'Running',
  completed: 'Completed',
  failed: 'Failed',
  paused: 'Paused',
};

export const SESSION_MODE_LABELS: Record<SessionMode, string> = {
  quick: 'Quick (1-2 iterations)',
  standard: 'Standard (3 iterations)',
  deep: 'Deep Analysis (5+ iterations)',
};
