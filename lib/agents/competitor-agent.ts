import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ResearchSource } from '@/types';
import { COMPETITOR_ANALYSIS_PROMPT } from '@/lib/prompts';

export interface CompetitorResult {
  mainCompetitors: Array<{
    name: string;
    description: string;
    strengths: string[];
    differentiators: string;
  }>;
  marketPosition: string;
  competitiveAdvantages: string[];
  rawText: string;
  sources: ResearchSource[];
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}

export async function runCompetitorAgent(companyName: string): Promise<CompetitorResult> {
  const llm = new ChatGoogleGenerativeAI({
    model: 'gemini-2.5-flash',
    temperature: 0.1,
    apiKey: process.env.GOOGLE_API_KEY,
  });

  // Search for competitors
  const [compSearch, vsSearch] = await Promise.all([
    fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query: `${companyName} competitors alternatives market rivals`,
        search_depth: 'basic',
        max_results: 5,
      }),
    }).then(r => r.json()),
    fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query: `${companyName} vs competitors comparison market share 2024`,
        search_depth: 'basic',
        max_results: 4,
      }),
    }).then(r => r.json()),
  ]);

  const allResults = [
    ...(compSearch.results || []),
    ...(vsSearch.results || []),
  ];

  const rawText = allResults
    .map((r: { url: string; content: string }) => `Source: ${r.url}\n${r.content}`)
    .join('\n\n---\n\n');

  const response = await llm.invoke([
    {
      role: 'user',
      content: COMPETITOR_ANALYSIS_PROMPT(companyName, rawText.slice(0, 6000)),
    },
  ]);

  let parsed: Omit<CompetitorResult, 'rawText' | 'sources'>;
  try {
    const text = response.content as string;
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    parsed = JSON.parse(cleaned);
  } catch {
    parsed = {
      mainCompetitors: [],
      marketPosition: 'Competitor analysis data not available',
      competitiveAdvantages: [],
    };
  }

  const sources: ResearchSource[] = allResults.slice(0, 5).map((r: { title: string; url: string; content: string; score: number }, i: number) => ({
    id: `competitor-${i}`,
    title: r.title,
    url: r.url,
    domain: getDomain(r.url),
    snippet: r.content.slice(0, 200),
    confidence: (r.score >= 0.7 ? 'high' : r.score >= 0.4 ? 'medium' : 'low') as 'high' | 'medium' | 'low',
  }));

  return { ...parsed, rawText, sources };
}
