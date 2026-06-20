import { AccountPlan, PlanSectionKey, PLAN_SECTION_LABELS } from '@/types';

// ─── SSE helpers ─────────────────────────────────────────────────────────────

export function encodeSSE(type: string, data: unknown): Uint8Array {
  const encoder = new TextEncoder();
  const payload = `data: ${JSON.stringify({ type, data })}\n\n`;
  return encoder.encode(payload);
}

export function createSSEStream(): {
  stream: ReadableStream;
  emit: (type: string, data: unknown) => void;
  close: () => void;
} {
  let controller: ReadableStreamDefaultController;

  const stream = new ReadableStream({
    start(c) {
      controller = c;
    },
  });

  const emit = (type: string, data: unknown) => {
    try {
      controller.enqueue(encodeSSE(type, data));
    } catch {}
  };

  const close = () => {
    try {
      controller.close();
    } catch {}
  };

  return { stream, emit, close };
}

// ─── Markdown export ─────────────────────────────────────────────────────────

export function planToMarkdown(plan: AccountPlan): string {
  const header = `# Account Plan: ${plan.companyName}

> **Research Confidence**: ${plan.confidence.toUpperCase()} — ${plan.confidenceReason}  
> **Generated**: ${new Date().toLocaleDateString()}

---
`;

  const sections = plan.sections
    .map(s => `## ${s.title}\n\n${s.content}`)
    .join('\n\n---\n\n');

  const sourcesSection = `\n\n---\n\n## Sources\n\n${plan.sources
    .map(s => `- [${s.title}](${s.url}) — ${s.confidence} confidence`)
    .join('\n')}`;

  return header + sections + sourcesSection;
}

// ─── JSON export ─────────────────────────────────────────────────────────────

export function planToJSON(plan: AccountPlan): string {
  const structured = {
    metadata: {
      companyName: plan.companyName,
      confidence: plan.confidence,
      confidenceReason: plan.confidenceReason,
      generatedAt: new Date().toISOString(),
    },
    sections: plan.sections.reduce((acc, s) => {
      acc[s.key] = { title: s.title, content: s.content };
      return acc;
    }, {} as Record<string, { title: string; content: string }>),
    sources: plan.sources,
  };
  return JSON.stringify(structured, null, 2);
}

// ─── Extract company name from message ───────────────────────────────────────

export function extractCompanyName(message: string): string | null {
  const patterns = [
    /research\s+(?:about\s+)?([A-Za-z0-9\s\.\-&]+?)(?:\s+for me|\s+please|\.|\?|$)/i,
    /analyze\s+(?:about\s+)?([A-Za-z0-9\s\.\-&]+?)(?:\s+for me|\s+please|\.|\?|$)/i,
    /(?:account plan|plan)\s+(?:for|about)\s+([A-Za-z0-9\s\.\-&]+?)(?:\s+for me|\s+please|\.|\?|$)/i,
    /(?:tell me about|info on|information about)\s+([A-Za-z0-9\s\.\-&]+?)(?:\s+please|\.|\?|$)/i,
    /^([A-Za-z0-9\s\.\-&]{2,40})$/i,
  ];

  for (const pattern of patterns) {
    const match = message.trim().match(pattern);
    if (match && match[1]) {
      const name = match[1].trim();
      if (name.length >= 2 && name.length <= 60) {
        return name;
      }
    }
  }
  return null;
}

// ─── Generate unique ID ───────────────────────────────────────────────────────

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
