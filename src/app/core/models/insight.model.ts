export type InsightCategory =
  | 'idea'
  | 'decision'
  | 'open_question'
  | 'assumption'
  | 'risk'
  | 'improvement'
  | 'consensus';

export interface Insight {
  id: string;
  iterationId: string;
  content: string;
  category: InsightCategory;
  relevanceScore: number;
  sourcePersona: string | null;
  tags: string[];
  isCarriedForward: boolean;
  createdAt: string;
}

export const INSIGHT_CATEGORY_LABELS: Record<InsightCategory, string> = {
  idea: 'Idea',
  decision: 'Decision',
  open_question: 'Open Question',
  assumption: 'Assumption',
  risk: 'Risk',
  improvement: 'Improvement',
  consensus: 'Consensus',
};

export const INSIGHT_CATEGORY_COLORS: Record<InsightCategory, string> = {
  idea: '#6366f1',
  decision: '#10b981',
  open_question: '#f59e0b',
  assumption: '#8b5cf6',
  risk: '#ef4444',
  improvement: '#3b82f6',
  consensus: '#14b8a6',
};

export const INSIGHT_CATEGORY_ICONS: Record<InsightCategory, string> = {
  idea: 'lightbulb',
  decision: 'gavel',
  open_question: 'help_outline',
  assumption: 'psychology',
  risk: 'warning',
  improvement: 'trending_up',
  consensus: 'handshake',
};
