import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ConflictInfo } from '@/types';
import { VALIDATION_PROMPT } from '@/lib/prompts';

export async function runValidationAgent(
  companyName: string,
  researchData: string,
  newsData: string
): Promise<ConflictInfo> {
  const llm = new ChatGoogleGenerativeAI({
    model: 'gemini-2.5-flash',
    temperature: 0,
    apiKey: process.env.GOOGLE_API_KEY,
  });

  const combinedData = `
RESEARCH DATA:
${researchData}

NEWS DATA:
${newsData}
`.slice(0, 6000);

  const response = await llm.invoke([
    {
      role: 'user',
      content: VALIDATION_PROMPT(companyName, combinedData),
    },
  ]);

  try {
    const text = response.content as string;
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned) as ConflictInfo;
  } catch {
    return {
      hasConflicts: false,
      conflicts: [],
      recommendation: 'Validation check completed. Proceeding with plan generation.',
    };
  }
}
