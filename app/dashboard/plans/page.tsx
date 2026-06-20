'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, ArrowRight, Calendar, Building2, Loader, Eye, Trash2 } from 'lucide-react';
import { ConfidenceScore } from '@/components/plan/ConfidenceScore';
import { ConfidenceLevel } from '@/types';
import { toast } from 'sonner';

interface SavedPlan {
  id: string;
  company_id: string;
  created_at: string;
  plan_data: {
    companyName: string;
    confidence: ConfidenceLevel;
    confidenceReason?: string;
  };
}

export default function PlansPage() {
  const [plans, setPlans] = useState<SavedPlan[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadPlans() {
    try {
      const res = await fetch('/api/plans');
      if (!res.ok) throw new Error('Failed to load plans');
      const data = await res.json();
      setPlans(data.plans || []);
    } catch (err) {
      console.error('Error fetching plans:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlans();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this account plan?')) return;

    try {
      const res = await fetch(`/api/plans/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
      toast.success('Account plan deleted');
      setPlans(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      toast.error('Failed to delete plan');
    }
  };

  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <Header title="Account Plans" subtitle="Your saved account plans" />
      
      <div style={{ padding: 32, maxWidth: 900, margin: '0 auto' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
            <Loader className="animate-spin" size={32} color="var(--accent)" />
          </div>
        ) : plans.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
            style={{
              padding: 48,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: 'rgba(99,102,241,0.12)',
                border: '1px solid rgba(99,102,241,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BookOpen size={28} color="var(--accent)" />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>
              No saved plans yet
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', maxWidth: 360 }}>
              Research a company and generate an account plan. Use the Save button in the plan view to store it here.
            </p>
            <Link href="/dashboard/research/new" style={{ textDecoration: 'none' }}>
              <button
                className="btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}
              >
                Start Research
                <ArrowRight size={14} />
              </button>
            </Link>
          </motion.div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {plans.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card hover-card"
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      background: 'rgba(99,102,241,0.08)',
                      border: '1px solid rgba(99,102,241,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Building2 size={20} color="var(--accent)" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.plan_data.companyName}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={12} />
                        {new Date(p.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      {p.plan_data.confidence && (
                        <span style={{
                          fontSize: 10,
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: 12,
                          background: p.plan_data.confidence === 'high' ? 'rgba(34,197,94,0.12)' : p.plan_data.confidence === 'medium' ? 'rgba(234,179,8,0.12)' : 'rgba(239,68,68,0.12)',
                          color: p.plan_data.confidence === 'high' ? '#22c55e' : p.plan_data.confidence === 'medium' ? '#eab308' : '#ef4444',
                          border: `1px solid ${p.plan_data.confidence === 'high' ? 'rgba(34,197,94,0.2)' : p.plan_data.confidence === 'medium' ? 'rgba(234,179,8,0.2)' : 'rgba(239,68,68,0.2)'}`,
                          textTransform: 'uppercase',
                        }}>
                          {p.plan_data.confidence} Confidence
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Link href={`/dashboard/plans/${p.id}`} style={{ textDecoration: 'none' }}>
                    <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', fontSize: 12 }}>
                      <Eye size={12} />
                      View Plan
                    </button>
                  </Link>
                  <button
                    className="btn-danger"
                    onClick={(e) => handleDelete(p.id, e)}
                    style={{
                      background: 'rgba(239,68,68,0.08)',
                      border: '1px solid rgba(239,68,68,0.2)',
                      color: '#ef4444',
                      padding: 8,
                      borderRadius: 8,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    title="Delete plan"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
