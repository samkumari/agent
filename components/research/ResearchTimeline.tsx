'use client';

import { ResearchProgress } from '@/types';
import { motion } from 'framer-motion';
import { CheckCircle, Circle, AlertCircle, Loader } from 'lucide-react';

interface ResearchTimelineProps {
  progress: ResearchProgress[];
}

const stepIcons = {
  research: '🔍',
  news: '📰',
  competitors: '⚔️',
  validation: '✅',
  plan: '📋',
};

export function ResearchTimeline({ progress }: ResearchTimelineProps) {
  if (progress.length === 0) return null;

  return (
    <div
      style={{
        padding: '12px 16px',
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: 10 }}>
        RESEARCH PROGRESS
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {progress.map((step, i) => (
          <motion.div
            key={`${step.step}-${i}`}
            className="step-item"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div style={{ flexShrink: 0 }}>
              {step.status === 'running' ? (
                <Loader size={14} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
              ) : step.status === 'done' ? (
                <CheckCircle size={14} color="#22c55e" />
              ) : step.status === 'error' ? (
                <AlertCircle size={14} color="#ef4444" />
              ) : (
                <Circle size={14} color="var(--text-muted)" />
              )}
            </div>
            <span
              style={{
                fontSize: 12,
                color:
                  step.status === 'running'
                    ? 'var(--text-primary)'
                    : step.status === 'done'
                    ? 'var(--text-secondary)'
                    : step.status === 'error'
                    ? '#ef4444'
                    : 'var(--text-muted)',
                fontWeight: step.status === 'running' ? 500 : 400,
              }}
            >
              {stepIcons[step.step as keyof typeof stepIcons] || '•'} {step.message}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
