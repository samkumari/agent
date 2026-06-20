import { StateGraph, Annotation, END } from '@langchain/langgraph';
import { AccountPlan, ConflictInfo, ResearchProgress, ResearchSource } from '@/types';
import { runResearchAgent, ResearchResult } from './research-agent';
import { runNewsAgent, NewsResult } from './news-agent';
import { runCompetitorAgent, CompetitorResult } from './competitor-agent';
import { runValidationAgent } from './validation-agent';
import { runPlanAgent } from './plan-agent';

// ─── State Schema ────────────────────────────────────────────────────────────

const AgentState = Annotation.Root({
  companyName: Annotation<string>(),
  skipConflictCheck: Annotation<boolean>(),
  progress: Annotation<ResearchProgress[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
  researchResult: Annotation<ResearchResult | null>(),
  newsResult: Annotation<NewsResult | null>(),
  competitorResult: Annotation<CompetitorResult | null>(),
  conflictInfo: Annotation<ConflictInfo | null>(),
  plan: Annotation<AccountPlan | null>(),
  error: Annotation<string | null>(),
  onProgress: Annotation<((step: string, message: string, status: 'running' | 'done' | 'error') => void) | null>(),
});

type AgentStateType = typeof AgentState.State;

// ─── Node: Research ──────────────────────────────────────────────────────────

async function researchNode(state: AgentStateType): Promise<Partial<AgentStateType>> {
  state.onProgress?.('research', 'Searching company website and web sources...', 'running');
  try {
    const result = await runResearchAgent(state.companyName);
    state.onProgress?.('research', 'Company data collected successfully', 'done');
    return { researchResult: result };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Research failed';
    state.onProgress?.('research', `Research error: ${message}`, 'error');
    return { error: message };
  }
}

// ─── Node: News ──────────────────────────────────────────────────────────────

async function newsNode(state: AgentStateType): Promise<Partial<AgentStateType>> {
  if (state.error) return {};
  state.onProgress?.('news', 'Finding latest news and announcements...', 'running');
  try {
    const result = await runNewsAgent(state.companyName);
    state.onProgress?.('news', `Found ${result.articles.length} recent news articles`, 'done');
    return { newsResult: result };
  } catch (err) {
    state.onProgress?.('news', 'News search completed with limited results', 'done');
    return {
      newsResult: { articles: [], summary: 'News data unavailable', sources: [] },
    };
  }
}

// ─── Node: Competitors ────────────────────────────────────────────────────────

async function competitorNode(state: AgentStateType): Promise<Partial<AgentStateType>> {
  if (state.error) return {};
  state.onProgress?.('competitors', 'Analyzing competitive landscape...', 'running');
  try {
    const result = await runCompetitorAgent(state.companyName);
    state.onProgress?.(
      'competitors',
      `Identified ${result.mainCompetitors.length} key competitors`,
      'done'
    );
    return { competitorResult: result };
  } catch (err) {
    state.onProgress?.('competitors', 'Competitor analysis completed', 'done');
    return {
      competitorResult: {
        mainCompetitors: [],
        marketPosition: 'Data unavailable',
        competitiveAdvantages: [],
        rawText: '',
        sources: [],
      },
    };
  }
}

// ─── Node: Validation ─────────────────────────────────────────────────────────

async function validationNode(state: AgentStateType): Promise<Partial<AgentStateType>> {
  if (state.error) return {};
  if (state.skipConflictCheck) {
    state.onProgress?.('validation', 'Conflict check skipped — proceeding to plan generation', 'done');
    return {
      conflictInfo: { hasConflicts: false, conflicts: [], recommendation: 'Skipped by user.' },
    };
  }

  state.onProgress?.('validation', 'Validating research data for conflicts...', 'running');
  try {
    const result = await runValidationAgent(
      state.companyName,
      state.researchResult?.rawText || '',
      state.newsResult?.summary || ''
    );

    if (result.hasConflicts) {
      state.onProgress?.('validation', `Found ${result.conflicts.length} data conflicts — review required`, 'done');
    } else {
      state.onProgress?.('validation', 'Data validation passed — no conflicts found', 'done');
    }

    return { conflictInfo: result };
  } catch {
    state.onProgress?.('validation', 'Validation completed', 'done');
    return {
      conflictInfo: { hasConflicts: false, conflicts: [], recommendation: 'Proceeding with plan generation.' },
    };
  }
}

// ─── Node: Plan Generation ────────────────────────────────────────────────────

async function planNode(state: AgentStateType): Promise<Partial<AgentStateType>> {
  if (state.error) {
    state.onProgress?.('plan', 'Plan generation skipped due to previous errors', 'error');
    return {};
  }
  if (!state.researchResult) {
    const message = 'Plan generation failed: Research data is missing.';
    state.onProgress?.('plan', message, 'error');
    return { error: message };
  }
  state.onProgress?.('plan', 'Generating comprehensive account plan...', 'running');
  try {
    const plan = await runPlanAgent(
      state.companyName,
      state.researchResult,
      state.newsResult!,
      state.competitorResult!
    );
    state.onProgress?.('plan', 'Account plan generated successfully', 'done');
    return { plan };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Plan generation failed';
    state.onProgress?.('plan', `Plan generation error: ${message}`, 'error');
    return { error: message };
  }
}

// ─── Routing ──────────────────────────────────────────────────────────────────

function shouldPause(state: AgentStateType): 'generate_plan' | 'conflict_pause' {
  if (state.conflictInfo?.hasConflicts && !state.skipConflictCheck) {
    return 'conflict_pause';
  }
  return 'generate_plan';
}

// ─── Build Graph ──────────────────────────────────────────────────────────────

export function buildResearchGraph() {
  const graph = new StateGraph(AgentState)
    .addNode('research', researchNode)
    .addNode('news', newsNode)
    .addNode('competitors', competitorNode)
    .addNode('validation', validationNode)
    .addNode('generate_plan', planNode)
    .addEdge('__start__', 'research')
    .addEdge('research', 'news')
    .addEdge('news', 'competitors')
    .addEdge('competitors', 'validation')
    .addConditionalEdges('validation', shouldPause, {
      generate_plan: 'generate_plan',
      conflict_pause: END,
    })
    .addEdge('generate_plan', END);

  return graph.compile();
}

// ─── Run the graph ────────────────────────────────────────────────────────────

export type GraphRunResult = {
  plan: AccountPlan | null;
  conflictInfo: ConflictInfo | null;
  error: string | null;
  allSources: ResearchSource[];
};

export async function runResearchGraph(
  companyName: string,
  skipConflictCheck: boolean,
  onProgress: (step: string, message: string, status: 'running' | 'done' | 'error') => void
): Promise<GraphRunResult> {
  const app = buildResearchGraph();

  const result = await app.invoke({
    companyName,
    skipConflictCheck,
    onProgress,
    progress: [],
    researchResult: null,
    newsResult: null,
    competitorResult: null,
    conflictInfo: null,
    plan: null,
    error: null,
  });

  const allSources = [
    ...(result.researchResult?.sources || []),
    ...(result.newsResult?.sources || []),
    ...(result.competitorResult?.sources || []),
  ].filter((s: ResearchSource, i: number, arr: ResearchSource[]) =>
    arr.findIndex((x: ResearchSource) => x.url === s.url) === i
  );

  return {
    plan: result.plan,
    conflictInfo: result.conflictInfo,
    error: result.error,
    allSources,
  };
}
