import { ResearchSource } from '@/types';

export interface NewsResult {
  articles: Array<{
    title: string;
    url: string;
    content: string;
    publishedAt?: string;
    score: number;
  }>;
  summary: string;
  sources: ResearchSource[];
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

export async function runNewsAgent(companyName: string): Promise<NewsResult> {
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query: `${companyName} latest news 2024 2025 announcement product launch partnership acquisition`,
      search_depth: 'basic',
      topic: 'news',
      max_results: 8,
      days: 90,
    }),
  });

  if (!res.ok) {
    return { articles: [], summary: 'News search unavailable', sources: [] };
  }

  const data = await res.json();
  const results = data.results || [];

  const articles = results.map((r: { title: string; url: string; content: string; published_date?: string; score: number }) => ({
    title: r.title,
    url: r.url,
    content: r.content,
    publishedAt: r.published_date,
    score: r.score,
  }));

  const summary = articles
    .slice(0, 5)
    .map((a: { title: string; content: string }) => `• ${a.title}: ${a.content.slice(0, 200)}`)
    .join('\n');

  const sources: ResearchSource[] = articles.slice(0, 6).map((a: { title: string; url: string; content: string; score: number }, i: number) => ({
    id: `news-${i}`,
    title: a.title,
    url: a.url,
    domain: getDomain(a.url),
    snippet: a.content.slice(0, 200),
    confidence: scoreToConfidence(a.score),
  }));

  return { articles, summary, sources };
}
