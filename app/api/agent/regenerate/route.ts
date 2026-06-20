import { NextRequest } from 'next/server';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { SECTION_REGEN_PROMPT } from '@/lib/prompts';
import { PlanSectionKey } from '@/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const { sectionKey, companyName, currentContent, instruction, fullPlanContext } =
      await request.json();

    if (!sectionKey || !companyName || !instruction) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const llm = new ChatGoogleGenerativeAI({
      model: 'gemini-3.5-flash',
      temperature: 0.4,
      apiKey: process.env.GOOGLE_API_KEY,
    });

    const contextSummary = Object.entries(fullPlanContext || {})
      .filter(([k]) => k !== sectionKey)
      .map(([k, v]) => `${k}: ${String(v).slice(0, 300)}`)
      .join('\n');

    const response = await llm.invoke([
      {
        role: 'user',
        content: SECTION_REGEN_PROMPT(
          sectionKey as PlanSectionKey,
          companyName,
          currentContent || '',
          instruction,
          contextSummary
        ),
      },
    ]);

    const newContent = response.content as string;
    return Response.json({ content: newContent });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'Regeneration failed' },
      { status: 500 }
    );
  }
}
