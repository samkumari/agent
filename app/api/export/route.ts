import { NextRequest } from 'next/server';
import { planToMarkdown, planToJSON } from '@/lib/utils/export';
import { AccountPlan } from '@/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { plan, format }: { plan: AccountPlan; format: 'markdown' | 'json' | 'pdf' } =
      await request.json();

    if (!plan || !format) {
      return Response.json({ error: 'plan and format are required' }, { status: 400 });
    }

    if (format === 'markdown') {
      const md = planToMarkdown(plan);
      return new Response(md, {
        headers: {
          'Content-Type': 'text/markdown',
          'Content-Disposition': `attachment; filename="${plan.companyName.replace(/\s+/g, '_')}_account_plan.md"`,
        },
      });
    }

    if (format === 'json') {
      const json = planToJSON(plan);
      return new Response(json, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="${plan.companyName.replace(/\s+/g, '_')}_account_plan.json"`,
        },
      });
    }

    // PDF: return markdown (client will render as PDF via jsPDF)
    const md = planToMarkdown(plan);
    return Response.json({ content: md, companyName: plan.companyName });
  } catch (err) {
    return Response.json({ error: 'Export failed' }, { status: 500 });
  }
}
