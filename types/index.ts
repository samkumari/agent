// ─── Core Domain Types ─────────────────────────────────────────────────────

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface ResearchSource {
  id: string;
  title: string;
  url: string;
  domain: string;
  snippet: string;
  confidence: ConfidenceLevel;
  publishedAt?: string;
}

export interface ResearchProgress {
  step: string;
  message: string;
  status: 'pending' | 'running' | 'done' | 'error';
  timestamp: number;
}

export interface ConflictInfo {
  hasConflicts: boolean;
  conflicts: string[];
  recommendation: string;
}

// ─── Account Plan ──────────────────────────────────────────────────────────

export interface AccountPlanSection {
  key: string;
  title: string;
  content: string;
  isEditing?: boolean;
}

export interface AccountPlan {
  id?: string;
  companyId?: string;
  companyName: string;
  confidence: ConfidenceLevel;
  confidenceReason: string;
  sources: ResearchSource[];
  sections: AccountPlanSection[];
  createdAt?: string;
  updatedAt?: string;
}

export const PLAN_SECTION_KEYS = [
  'companyOverview',
  'industryAnalysis',
  'keyDecisionMakers',
  'businessChallenges',
  'growthOpportunities',
  'competitorLandscape',
  'outreachStrategy',
  'proposedSolutions',
  'actionPlan',
  'executiveSummary',
] as const;

export type PlanSectionKey = typeof PLAN_SECTION_KEYS[number];

export const PLAN_SECTION_LABELS: Record<PlanSectionKey, string> = {
  companyOverview: 'Company Overview',
  industryAnalysis: 'Industry Analysis',
  keyDecisionMakers: 'Key Decision Makers',
  businessChallenges: 'Business Challenges',
  growthOpportunities: 'Growth Opportunities',
  competitorLandscape: 'Competitor Landscape',
  outreachStrategy: 'Recommended Outreach Strategy',
  proposedSolutions: 'Proposed Solutions',
  actionPlan: 'Action Plan',
  executiveSummary: 'Executive Summary',
};

// ─── Chat ──────────────────────────────────────────────────────────────────

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

// ─── Research Session ──────────────────────────────────────────────────────

export interface ResearchSession {
  id: string;
  companyName: string;
  messages: ChatMessage[];
  progress: ResearchProgress[];
  plan?: AccountPlan;
  sources: ResearchSource[];
  status: 'idle' | 'researching' | 'conflict' | 'complete' | 'error';
  conflictInfo?: ConflictInfo;
  createdAt: number;
}

// ─── SSE Event Types ───────────────────────────────────────────────────────

export type SSEEventType = 'progress' | 'conflict' | 'message' | 'plan' | 'error' | 'done';

export interface SSEEvent {
  type: SSEEventType;
  data: unknown;
}

export interface ProgressEvent {
  step: string;
  message: string;
  status: 'running' | 'done' | 'error';
}

// ─── API Payloads ──────────────────────────────────────────────────────────

export interface ResearchRequest {
  companyName: string;
  sessionId: string;
  messages: ChatMessage[];
  userInstruction?: string;
  skipConflictCheck?: boolean;
}

export interface RegenerateRequest {
  planId?: string;
  sectionKey: string;
  currentContent: string;
  companyName: string;
  instruction: string;
  fullPlanContext: Record<string, string>;
}

// ─── Supabase DB Types ─────────────────────────────────────────────────────

export interface DBCompany {
  id: string;
  company_name: string;
  research_data: unknown;
  created_at: string;
}

export interface DBAccountPlan {
  id: string;
  company_id: string;
  plan_data: unknown;
  created_at: string;
}

export interface DBChatHistory {
  id: string;
  company_id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
}
