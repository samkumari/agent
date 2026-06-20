'use client';

import { ConfidenceLevel } from '@/types';
import { ShieldCheck, ShieldAlert, Shield } from 'lucide-react';

interface ConfidenceScoreProps {
  level: ConfidenceLevel;
  reason: string;
}

const config = {
  high: {
    icon: ShieldCheck,
    label: 'High Confidence',
    color: '#22c55e',
    bg: 'rgba(34, 197, 94, 0.1)',
    border: 'rgba(34, 197, 94, 0.3)',
  },
  medium: {
    icon: Shield,
    label: 'Medium Confidence',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.1)',
    border: 'rgba(245, 158, 11, 0.3)',
  },
  low: {
    icon: ShieldAlert,
    label: 'Low Confidence',
    color: '#ef4444',
    bg: 'rgba(239, 68, 68, 0.1)',
    border: 'rgba(239, 68, 68, 0.3)',
  },
};

export function ConfidenceScore({ level, reason }: ConfidenceScoreProps) {
  const { icon: Icon, label, color, bg, border } = config[level];

  return (
    <div
      style={{
        padding: '8px 10px',
        borderRadius: 8,
        background: bg,
        border: `1px solid ${border}`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <Icon size={14} color={color} />
        <span style={{ fontSize: 11, fontWeight: 700, color, letterSpacing: '0.04em' }}>
          {label.toUpperCase()}
        </span>
      </div>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
        {reason}
      </p>
    </div>
  );
}
