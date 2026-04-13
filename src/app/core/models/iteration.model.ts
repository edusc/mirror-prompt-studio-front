import { Message } from './message.model';
import { Insight } from './insight.model';

export type IterationStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface PromptIteration {
  id: string;
  sessionId: string;
  iterationNumber: number;
  status: IterationStatus;
  inputPrompt: string;
  outputPrompt: string | null;
  consolidatedDiscussion: string | null;
  totalTokensUsed: number;
  messages?: Message[];
  insights?: Insight[];
  createdAt: string;
  updatedAt: string;
}
