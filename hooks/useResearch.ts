'use client';

import { useState, useRef, useCallback } from 'react';
import { AccountPlan, ChatMessage, ConflictInfo, ResearchProgress, ResearchSource } from '@/types';
import { generateId } from '@/lib/utils/export';

type ResearchStatus = 'idle' | 'researching' | 'conflict' | 'complete' | 'error';

export function useResearch() {
  const [status, setStatus] = useState<ResearchStatus>('idle');
  const [progress, setProgress] = useState<ResearchProgress[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [plan, setPlan] = useState<AccountPlan | null>(null);
  const [conflictInfo, setConflictInfo] = useState<ConflictInfo | null>(null);
  const [sources, setSources] = useState<ResearchSource[]>([]);
  const [currentCompany, setCurrentCompany] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const addMessage = useCallback((role: 'user' | 'assistant', content: string) => {
    setMessages(prev => [
      ...prev,
      { id: generateId(), role, content, timestamp: Date.now() },
    ]);
  }, []);

  const startResearch = useCallback(async (companyName: string, skipConflictCheck = false) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setCurrentCompany(companyName);
    setStatus('researching');
    setProgress([]);
    setPlan(null);
    setConflictInfo(null);
    setError(null);

    try {
      const res = await fetch('/api/agent/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, skipConflictCheck }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) throw new Error('Research request failed');
      if (!res.body) throw new Error('No response body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const { type, data } = JSON.parse(line.slice(6));

            if (type === 'progress') {
              setProgress(prev => [
                ...prev,
                {
                  step: data.step,
                  message: data.message,
                  status: data.status,
                  timestamp: Date.now(),
                },
              ]);
            } else if (type === 'conflict') {
              setConflictInfo(data);
              setStatus('conflict');
              addMessage(
                'assistant',
                `⚠️ **Conflicting Information Detected**\n\n${data.conflicts.map((c: string) => `- ${c}`).join('\n')}\n\n**Recommendation:** ${data.recommendation}\n\nWould you like me to continue anyway, or investigate further?`
              );
            } else if (type === 'plan') {
              setPlan(data);
              setSources(data.sources || []);
              setStatus('complete');
              addMessage(
                'assistant',
                `✅ **Account plan for ${companyName} is ready!**\n\nI've generated a comprehensive 10-section plan with:\n- Company overview and industry analysis\n- Key decision makers and business challenges\n- Growth opportunities and competitive landscape\n- Outreach strategy and proposed solutions\n- 30-60-90 day action plan\n\nYou can view, edit, and export the plan on the right panel.`
              );
              // Autosave to Supabase database
              fetch('/api/plans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ planData: data, companyName }),
              }).catch(err => console.error('Autosave plan failed:', err));
            } else if (type === 'error') {
              setError(data.message);
              setStatus('error');
              addMessage('assistant', `❌ Research error: ${data.message}`);
            }
          } catch {}
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(msg);
      setStatus('error');
      addMessage('assistant', `❌ An error occurred: ${msg}`);
    }
  }, [addMessage]);

  const continueResearch = useCallback(() => {
    if (currentCompany) {
      addMessage('user', 'Continue with plan generation anyway.');
      startResearch(currentCompany, true);
    }
  }, [currentCompany, startResearch, addMessage]);

  const reset = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    setStatus('idle');
    setProgress([]);
    setMessages([]);
    setPlan(null);
    setConflictInfo(null);
    setSources([]);
    setCurrentCompany('');
    setError(null);
  }, []);

  return {
    status,
    progress,
    messages,
    plan,
    conflictInfo,
    sources,
    currentCompany,
    error,
    startResearch,
    continueResearch,
    addMessage,
    setPlan,
    reset,
  };
}
