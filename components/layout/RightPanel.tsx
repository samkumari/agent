'use client';

import { ResearchSource } from '@/types';
import { AccountPlan } from '@/types';
import { ExternalLink, Globe, TrendingUp, Users, DollarSign } from 'lucide-react';
import { ConfidenceScore } from '@/components/plan/ConfidenceScore';
import { motion } from 'framer-motion';

interface RightPanelProps {
  plan: AccountPlan | null;
  sources: ResearchSource[];
  companyName: string;
}

export function RightPanel({ plan, sources, companyName }: RightPanelProps) {
  const companySection = plan?.sections.find(s => s.key === 'companyOverview');

  return (
    <aside
      style={{
        width: 280,
        flexShrink: 0,
        borderLeft: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
        height: '100%',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
      }}
    >
      {/* Company Snapshot */}
      <div style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: 12 }}>
          COMPANY SNAPSHOT
        </div>

        {companyName ? (
          <div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                fontWeight: 800,
                color: 'white',
                marginBottom: 10,
              }}
            >
              {companyName[0]?.toUpperCase()}
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
              {companyName}
            </div>
            {plan && (
              <div style={{ marginTop: 10 }}>
                <ConfidenceScore level={plan.confidence} reason={plan.confidenceReason} />
              </div>
            )}
          </div>
        ) : (
          <div style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
            No company researched yet. Start a conversation to begin.
          </div>
        )}
      </div>

      {/* Sources */}
      <div style={{ padding: 16, borderBottom: '1px solid var(--border)', flex: 1 }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: 12 }}>
          SOURCES ({sources.length})
        </div>

        {sources.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>
            Sources will appear after research completes.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sources.map((source) => (
              <motion.a
                key={source.id}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ x: 2 }}
                style={{
                  display: 'block',
                  padding: '8px 10px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  textDecoration: 'none',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 2,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: 180,
                    }}
                  >
                    {source.domain}
                  </span>
                  <span
                    className={`badge badge-${source.confidence}`}
                    style={{ fontSize: 9 }}
                  >
                    {source.confidence}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                  }}
                >
                  {source.title}
                </div>
              </motion.a>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
