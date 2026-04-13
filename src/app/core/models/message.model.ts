import { Persona } from './persona.model';

export type MessageType =
  | 'analysis'
  | 'response'
  | 'question'
  | 'critique'
  | 'agreement'
  | 'suggestion'
  | 'system';

export interface Message {
  id: string;
  iterationId: string;
  personaId: string | null;
  persona?: Persona;
  content: string;
  messageType: MessageType;
  sequenceOrder: number;
  createdAt: string;
}

export const MESSAGE_TYPE_ICONS: Record<MessageType, string> = {
  analysis: 'analytics',
  response: 'chat',
  question: 'help_outline',
  critique: 'feedback',
  agreement: 'thumb_up',
  suggestion: 'lightbulb',
  system: 'info',
};

export const MESSAGE_TYPE_LABELS: Record<MessageType, string> = {
  analysis: 'Analysis',
  response: 'Response',
  question: 'Question',
  critique: 'Critique',
  agreement: 'Agreement',
  suggestion: 'Suggestion',
  system: 'System',
};
