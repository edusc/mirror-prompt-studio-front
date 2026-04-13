export interface Persona {
  id: string;
  name: string;
  role: PersonaRole;
  description?: string;
  criticalityLevel: CriticalityLevel;
  communicationStyle: string;
  focusArea: FocusArea;
  systemPrompt: string;
  avatarColor: string;
  isTemplate: boolean;
  traits: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export type PersonaRole =
  | 'senior_developer'
  | 'architect'
  | 'product_manager'
  | 'ux_designer'
  | 'security_expert'
  | 'data_scientist'
  | 'devops'
  | 'custom';

export type CriticalityLevel = 'low' | 'medium' | 'high' | 'extreme';
export type FocusArea =
  | 'technical'
  | 'product'
  | 'ux'
  | 'performance'
  | 'security'
  | 'business'
  | 'architecture';

export const PERSONA_ROLE_LABELS: Record<PersonaRole, string> = {
  senior_developer: 'Senior Developer',
  architect: 'System Architect',
  product_manager: 'Product Manager',
  ux_designer: 'UX Designer',
  security_expert: 'Security Expert',
  data_scientist: 'Data Scientist',
  devops: 'DevOps Engineer',
  custom: 'Custom',
};

export const FOCUS_AREA_LABELS: Record<FocusArea, string> = {
  technical: 'Technical',
  product: 'Product',
  ux: 'UX',
  performance: 'Performance',
  security: 'Security',
  business: 'Business',
  architecture: 'Architecture',
};

export const CRITICALITY_LABELS: Record<CriticalityLevel, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  extreme: 'Extreme',
};

export interface CreatePersonaDto {
  name: string;
  role?: PersonaRole;
  description?: string;
  criticalityLevel?: CriticalityLevel;
  communicationStyle?: string;
  focusArea?: FocusArea;
  systemPrompt: string;
  avatarColor?: string;
  isTemplate?: boolean;
  traits?: Record<string, any>;
}
