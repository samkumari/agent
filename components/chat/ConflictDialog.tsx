'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ChevronRight, RefreshCw } from 'lucide-react';
import { ConflictInfo } from '@/types';

interface ConflictDialogProps {
  conflictInfo: ConflictInfo;
  onContinue: () => void;
  onInvestigate: () => void;
  isLoading: boolean;
}

export function ConflictDialog({ conflictInfo, onContinue, onInvestigate, isLoading }: ConflictDialogProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid rgba(245, 158, 11, 0.4)',
        borderRadius: 14,
        padding: 16,
        margin: '8px 0',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <AlertTriangle size={18} color="#f59e0b" />
        <span style={{ fontSize: 14, fontWeight: 700, color: '#f59e0b' }}>
          Conflicting Information Found
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
        {conflictInfo.conflicts.map((conflict, i) => (
          <div
            key={i}
            style={{
              fontSize: 12,
              color: 'var(--text-secondary)',
              padding: '6px 10px',
              background: 'rgba(245, 158, 11, 0.08)',
              borderRadius: 6,
              borderLeft: '3px solid rgba(245, 158, 11, 0.5)',
            }}
          >
            {conflict}
          </div>
        ))}
      </div>

      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
        {conflictInfo.recommendation}
      </p>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="btn-primary"
          onClick={onContinue}
          disabled={isLoading}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', fontSize: 12 }}
        >
          {isLoading ? <RefreshCw size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <ChevronRight size={12} />}
          Generate Anyway
        </button>
        <button
          className="btn-secondary"
          onClick={onInvestigate}
          disabled={isLoading}
          style={{ padding: '8px 14px', fontSize: 12 }}
        >
          Investigate Further
        </button>
      </div>
    </motion.div>
  );
}
