import { PlanSectionKey, PLAN_SECTION_LABELS } from '@/types';

// ─── Research Agent ─────────────────────────────────────────────────────────

export const RESEARCH_SYSTEM_PROMPT = `You are an expert B2B sales intelligence analyst. 
Your job is to analyze and synthesize company research data into structured, actionable insights.
Always be factual, concise, and focused on business value.
When data is uncertain, say so clearly.`;

export const RESEARCH_EXTRACTION_PROMPT = (companyName: string, rawData: string) => `
Analyze the following raw research data about ${companyName} and extract structured information.

Raw Data:
${rawData}

Extract and return a JSON object with these fields:
{
  "overview": "2-3 sentence company description",
  "founded": "year or unknown",
  "headquarters": "location or unknown", 
  "employees": "employee count range or unknown",
  "revenue": "revenue range or unknown",
  "publicPrivate": "public/private/unknown",
  "ticker": "stock ticker if public, else null",
  "products": ["list of main products/services"],
  "leadership": [{"name": "...", "title": "..."}],
  "industryPosition": "description of market position",
  "recentDevelopments": ["list of recent news items"]
}

Return ONLY valid JSON, no markdown.
`;

// ─── Competitor Agent ────────────────────────────────────────────────────────

export const COMPETITOR_ANALYSIS_PROMPT = (companyName: string, competitors: string) => `
Analyze competitive landscape for ${companyName}.

Competitor Data:
${competitors}

Return a JSON object:
{
  "mainCompetitors": [
    {
      "name": "competitor name",
      "description": "brief description",
      "strengths": ["strength 1", "strength 2"],
      "differentiators": "how ${companyName} differs"
    }
  ],
  "marketPosition": "overall competitive positioning summary",
  "competitiveAdvantages": ["advantage 1", "advantage 2"]
}

Return ONLY valid JSON.
`;

// ─── Validation Agent ────────────────────────────────────────────────────────

export const VALIDATION_PROMPT = (companyName: string, data: string) => `
You are a fact-checking agent. Review the following research data about ${companyName} for conflicts or contradictions.

Research Data:
${data}

Look for:
- Conflicting revenue or employee figures
- Contradictory statements about products/services
- Inconsistent dates or timelines
- Contradictory leadership information

Return a JSON object:
{
  "hasConflicts": true/false,
  "conflicts": ["description of conflict 1", "description of conflict 2"],
  "recommendation": "Brief recommendation on how to proceed"
}

If no conflicts found, return { "hasConflicts": false, "conflicts": [], "recommendation": "Data is consistent. Proceeding with plan generation." }

Return ONLY valid JSON.
`;

// ─── Account Plan Agent ──────────────────────────────────────────────────────

export const ACCOUNT_PLAN_SYSTEM_PROMPT = `You are an expert enterprise sales strategist and account manager. 
You create comprehensive, professional account plans that help sales teams understand and win business with target companies.
Your plans are data-driven, specific, and actionable.`;

export const ACCOUNT_PLAN_PROMPT = (
  companyName: string,
  researchData: string,
  newsData: string,
  competitorData: string
) => `
Create a comprehensive B2B account plan for ${companyName} based on the following research:

COMPANY RESEARCH:
${researchData}

RECENT NEWS:
${newsData}

COMPETITOR ANALYSIS:
${competitorData}

Generate a detailed account plan. Return a JSON object with these exact keys:

{
  "companyOverview": "Comprehensive 3-5 paragraph overview of the company, its history, business model, and current state",
  "industryAnalysis": "Analysis of the industry, market trends, growth drivers, and challenges facing this sector",
  "keyDecisionMakers": "Known and likely decision makers, their roles, priorities, and how to reach them",
  "businessChallenges": "Top 3-5 specific business challenges this company is likely facing based on research",
  "growthOpportunities": "Specific growth opportunities where your solution could add value",
  "competitorLandscape": "How this company competes in their market and who their main rivals are",
  "outreachStrategy": "Step-by-step recommended outreach approach tailored to this company's culture and buying process",
  "proposedSolutions": "Specific products/services and use cases that would solve their identified challenges",
  "actionPlan": "Concrete 30-60-90 day action plan with specific milestones and next steps",
  "executiveSummary": "2-3 paragraph executive summary of the opportunity, key insights, and recommended approach"
}

Make each section detailed (minimum 150 words each), specific to ${companyName}, and actionable.
Return ONLY valid JSON.
`;

// ─── Section Regeneration ────────────────────────────────────────────────────

export const SECTION_REGEN_PROMPT = (
  sectionKey: PlanSectionKey,
  companyName: string,
  currentContent: string,
  instruction: string,
  context: string
) => `
You are rewriting the "${PLAN_SECTION_LABELS[sectionKey]}" section of an account plan for ${companyName}.

Current content:
${currentContent}

User instruction: ${instruction}

Context from other sections:
${context}

Rewrite this section following the user's instruction while keeping it specific, data-driven, and professional.
Return ONLY the new section content as plain text (no JSON, no markdown headers).
Minimum 150 words.
`;

// ─── Chat Agent ──────────────────────────────────────────────────────────────

export const CHAT_SYSTEM_PROMPT = `You are AccountPilot AI, an intelligent B2B sales research assistant.

You help users:
- Research companies and gather business intelligence
- Create detailed account plans for sales strategy
- Identify business opportunities and challenges
- Analyze competitive landscapes

When a user asks you to research a company, extract the company name and acknowledge you're starting research.
Be conversational, professional, and helpful.
If asked about a company, always offer to generate a full account plan.

Current date: ${new Date().toLocaleDateString()}`;
