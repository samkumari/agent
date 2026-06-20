'use client';

import { AccountPlan } from '@/types';
import { PlanSection } from './PlanSection';
import { ExportMenu } from './ExportMenu';
import { ConfidenceScore } from './ConfidenceScore';
import { useAccountPlan } from '@/hooks/useAccountPlan';
import { motion } from 'framer-motion';
import { Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface AccountPlanViewProps {
  plan: AccountPlan;
  onPlanUpdate: (plan: AccountPlan) => void;
  planId?: string;
}

export function AccountPlanView({ plan, onPlanUpdate, planId }: AccountPlanViewProps) {
  const { regenerating, regenerateSection, updateSection, exportPlan, savePlan } =
    useAccountPlan(plan, onPlanUpdate, planId);

  const handleSave = async () => {
    await savePlan();
    toast.success('Account plan saved successfully!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, height: '100%' }}>
      {/* Plan header */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-secondary)',
          position: 'sticky',
          top: 0,
          zIndex: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={16} color="var(--accent)" />
            <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
              Account Plan: {plan.companyName}
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn-secondary"
              onClick={handleSave}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', fontSize: 12 }}
            >
              <Save size={12} />
              Save
            </button>
            <ExportMenu
              onExport={exportPlan}
            />
          </div>
        </div>
        <ConfidenceScore level={plan.confidence} reason={plan.confidenceReason} />
      </div>

      {/* Sections */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {plan.sections.map((section, i) => (
          <PlanSection
            key={section.key}
            section={section}
            index={i}
            isRegenerating={regenerating === section.key}
            onUpdate={(content) => updateSection(section.key, content)}
            onRegenerate={(instruction) => regenerateSection(section.key, instruction)}
          />
        ))}
      </div>
    </div>
  );
}
