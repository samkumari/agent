import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ResearchSource } from '@/types';
import { RESEARCH_EXTRACTION_PROMPT, RESEARCH_SYSTEM_PROMPT } from '@/lib/prompts';

export interface ResearchResult {
  overview: string;
  founded: string;
  headquarters: string;
  employees: string;
  revenue: string;
  publicPrivate: string;
  ticker: string | null;
  products: string[];
  leadership: Array<{ name: string; title: string }>;
  industryPosition: string;
  recentDevelopments: string[];
  sources: ResearchSource[];
  rawText: string;
}

async function searchTavily(query: string): Promise<{ results: Array<{ title: string; url: string; content: string; score: number }> }> {
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query,
      search_depth: 'advanced',
      max_results: 5,
    }),
  });
  if (!res.ok) throw new Error(`Tavily search failed: ${res.statusText}`);
  return res.json();
}

async function scrapeWithFirecrawl(url: string): Promise<string> {
  try {
    const res = await fetch('https://api.firecrawl.dev/v0/scrape', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}`,
      },
      body: JSON.stringify({ url, pageOptions: { onlyMainContent: true } }),
    });
    if (!res.ok) return '';
    const data = await res.json();
    return data.data?.content || '';
  } catch {
    return '';
  }
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}

function scoreToConfidence(score: number): 'high' | 'medium' | 'low' {
  if (score >= 0.7) return 'high';
  if (score >= 0.4) return 'medium';
  return 'low';
}

export async function runResearchAgent(
  companyName: string
): Promise<ResearchResult> {
  const llm = new ChatGoogleGenerativeAI({
    model: 'gemini-2.5-flash',
    temperature: 0.1,
    apiKey: process.env.GOOGLE_API_KEY,
  });

  // Parallel searches
  const [mainSearch, aboutSearch] = await Promise.all([
    searchTavily(`${companyName} company overview products services business model`),
    searchTavily(`${companyName} about leadership team headquarters revenue employees`),
  ]);

  const allResults = [...mainSearch.results, ...aboutSearch.results];
  
  // Deduplicate by URL
  const seen = new Set<string>();
  const uniqueResults = allResults.filter(r => {
    if (seen.has(r.url)) return false;
    seen.add(r.url);
    return true;
  });

  // Try to scrape official website
  const officialDomain = uniqueResults.find(r => {
    const domain = getDomain(r.url);
    return domain.toLowerCase().includes(companyName.toLowerCase().split(' ')[0]);
  });

  let websiteContent = '';
  if (officialDomain) {
    websiteContent = await scrapeWithFirecrawl(officialDomain.url);
  }

  const rawText = [
    ...uniqueResults.map(r => `Source: ${r.url}\n${r.content}`),
    websiteContent ? `Website Content:\n${websiteContent.slice(0, 3000)}` : '',
  ].join('\n\n---\n\n');

  // Extract structured data with LLM
  const response = await llm.invoke([
    { role: 'system', content: RESEARCH_SYSTEM_PROMPT },
    { role: 'user', content: RESEARCH_EXTRACTION_PROMPT(companyName, rawText.slice(0, 8000)) },
  ]);

  let extracted: Omit<ResearchResult, 'sources' | 'rawText'>;
  try {
    const text = response.content as string;
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    extracted = JSON.parse(cleaned);
  } catch {
    extracted = {
      overview: `${companyName} is a company. Research data extraction encountered an issue.`,
      founded: 'unknown',
      headquarters: 'unknown',
      employees: 'unknown',
      revenue: 'unknown',
      publicPrivate: 'unknown',
      ticker: null,
      products: [],
      leadership: [],
      industryPosition: 'Information not available',
      recentDevelopments: [],
    };
  }

  const sources: ResearchSource[] = uniqueResults.slice(0, 8).map((r, i) => ({
    id: `research-${i}`,
    title: r.title,
    url: r.url,
    domain: getDomain(r.url),
    snippet: r.content.slice(0, 200),
    confidence: scoreToConfidence(r.score),
  }));

  return { ...extracted, sources, rawText: rawText.slice(0, 10000) };
}
