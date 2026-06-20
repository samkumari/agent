'use client';

import { use, useEffect, useState } from 'react';
import { AccountPlan } from '@/types';
import { AccountPlanView } from '@/components/plan/AccountPlanView';
import { RightPanel } from '@/components/layout/RightPanel';
import { Header } from '@/components/layout/Header';
import { ArrowLeft, Loader } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function PlanDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const [plan, setPlan] = useState<AccountPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadPlan() {
      try {
        const res = await fetch(`/api/plans/${id}`);
        if (!res.ok) throw new Error('Failed to load plan');
        const data = await res.json();
        
        if (data.plan && data.plan.plan_data) {
          // Parse the plan data and merge the id so we can use it
          setPlan(data.plan.plan_data);
        } else {
          throw new Error('Plan data not found');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Plan not found');
      } finally {
        setLoading(false);
      }
    }

    loadPlan();
  }, [id]);

  if (loading) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Header title="Loading Plan" subtitle="Retrieving account plan from database..." />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Loader className="animate-spin" size={32} color="var(--accent)" />
        </div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Header title="Error" subtitle="Plan unavailable" />
        <div style={{ padding: 32, maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ color: '#ef4444', marginBottom: 16 }}>{error || 'Plan not found.'}</p>
          <Link href="/dashboard/plans">
            <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 auto' }}>
              <ArrowLeft size={14} /> Back to Saved Plans
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden', width: '100%' }}>
      {/* Main panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '8px 20px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', gap: 12 }}>
          <Link href="/dashboard/plans">
            <button className="btn-secondary" style={{ padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <ArrowLeft size={12} /> Plans List
            </button>
          </Link>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <AccountPlanView plan={plan} onPlanUpdate={setPlan} planId={id} />
        </div>
      </div>

      {/* Right panel with sources & snapshot */}
      <RightPanel plan={plan} sources={plan.sources || []} companyName={plan.companyName} />
    </div>
  );
}
