export interface AgentEvent {
  type:
    | 'iteration_start'
    | 'persona_thinking'
    | 'persona_response'
    | 'insight_extracted'
    | 'iteration_complete'
    | 'session_complete'
    | 'error';
  sessionId: string;
  iterationNumber?: number;
  personaName?: string;
  content?: string;
  data?: any;
}
