import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { AccountPlan, AccountPlanSection, PLAN_SECTION_KEYS, PLAN_SECTION_LABELS, ConfidenceLevel } from '@/types';
import { ACCOUNT_PLAN_SYSTEM_PROMPT, ACCOUNT_PLAN_PROMPT } from '@/lib/prompts';
import { ResearchResult } from './research-agent';
import { NewsResult } from './news-agent';
import { CompetitorResult } from './competitor-agent';

function computeConfidence(research: ResearchResult): { level: ConfidenceLevel; reason: string } {
  const sourceCount = research.sources.length;
  const highConfSources = research.sources.filter(s => s.confidence === 'high').length;
  const hasLeadership = research.leadership.length > 0;
  const hasRevenue = research.revenue !== 'unknown';
  const hasOverview = research.overview.length > 50;

  const score = (
    (highConfSources / Math.max(sourceCount, 1)) * 40 +
    (hasLeadership ? 20 : 0) +
    (hasRevenue ? 20 : 0) +
    (hasOverview ? 20 : 0)
  );

  if (score >= 65) {
    return {
      level: 'high',
      reason: `Found ${sourceCount} sources with ${highConfSources} high-confidence results. Company profile is comprehensive.`,
    };
  } else if (score >= 35) {
    return {
      level: 'medium',
      reason: `Found ${sourceCount} sources but some data gaps exist. Recommend verifying revenue and leadership details.`,
    };
  } else {
    return {
      level: 'low',
      reason: `Limited data found across ${sourceCount} sources. Consider direct outreach or additional research.`,
    };
  }
}

export async function runPlanAgent(
  companyName: string,
  research: ResearchResult,
  news: NewsResult,
  competitors: CompetitorResult
): Promise<AccountPlan> {
  const llm = new ChatGoogleGenerativeAI({
    model: 'gemini-3.5-flash',
    temperature: 0.3,
    apiKey: process.env.GOOGLE_API_KEY,
  });

  const researchSummary = JSON.stringify({
    overview: research.overview,
    founded: research.founded,
    headquarters: research.headquarters,
    employees: research.employees,
    revenue: research.revenue,
    products: research.products,
    leadership: research.leadership,
    industryPosition: research.industryPosition,
    recentDevelopments: research.recentDevelopments,
  }, null, 2);

  const response = await llm.invoke([
    { role: 'system', content: ACCOUNT_PLAN_SYSTEM_PROMPT },
    {
      role: 'user',
      content: ACCOUNT_PLAN_PROMPT(
        companyName,
        researchSummary,
        news.summary,
        JSON.stringify(competitors.mainCompetitors, null, 2)
      ),
    },
  ]);

  let planData: Record<string, string>;
  try {
    const text = response.content as string;
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    planData = JSON.parse(cleaned);
  } catch {
    // Fallback plan
    planData = PLAN_SECTION_KEYS.reduce((acc, key) => {
      acc[key] = `${PLAN_SECTION_LABELS[key]} data for ${companyName}. Research generation encountered an issue — please try regenerating this section.`;
      return acc;
    }, {} as Record<string, string>);
  }

  const sections: AccountPlanSection[] = PLAN_SECTION_KEYS.map(key => ({
    key,
    title: PLAN_SECTION_LABELS[key],
    content: planData[key] || `Content not available for ${PLAN_SECTION_LABELS[key]}`,
  }));

  const allSources = [
    ...research.sources,
    ...news.sources,
    ...competitors.sources,
  ].filter((s, i, arr) => arr.findIndex(x => x.url === s.url) === i);

  const { level, reason } = computeConfidence(research);

  return {
    companyName,
    confidence: level,
    confidenceReason: reason,
    sources: allSources,
    sections,
  };
}
