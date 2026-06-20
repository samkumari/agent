'use client';

import { useState, useCallback } from 'react';
import { AccountPlan, AccountPlanSection } from '@/types';

export function useAccountPlan(
  plan: AccountPlan | null,
  setPlan: (p: AccountPlan) => void,
  planId?: string
) {
  const [regenerating, setRegenerating] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);

  const regenerateSection = useCallback(
    async (sectionKey: string, instruction: string) => {
      if (!plan) return;
      setRegenerating(sectionKey);

      try {
        const fullContext = plan.sections.reduce((acc, s) => {
          acc[s.key] = s.content;
          return acc;
        }, {} as Record<string, string>);

        const currentSection = plan.sections.find(s => s.key === sectionKey);

        const res = await fetch('/api/agent/regenerate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sectionKey,
            companyName: plan.companyName,
            currentContent: currentSection?.content || '',
            instruction,
            fullPlanContext: fullContext,
          }),
        });

        if (!res.ok) throw new Error('Regeneration failed');
        const { content } = await res.json();

        const updatedSections = plan.sections.map(s =>
          s.key === sectionKey ? { ...s, content } : s
        );
        setPlan({ ...plan, sections: updatedSections });
      } catch (err) {
        console.error('Regeneration error:', err);
      } finally {
        setRegenerating(null);
      }
    },
    [plan, setPlan]
  );

  const updateSection = useCallback(
    (sectionKey: string, content: string) => {
      if (!plan) return;
      const updatedSections = plan.sections.map(s =>
        s.key === sectionKey ? { ...s, content } : s
      );
      setPlan({ ...plan, sections: updatedSections });
    },
    [plan, setPlan]
  );

  const exportPlan = useCallback(
    async (format: 'pdf' | 'markdown' | 'json') => {
      if (!plan) return;

      if (format === 'pdf') {
        // Client-side PDF via jsPDF
        const { jsPDF } = await import('jspdf');
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 15;
        const maxWidth = pageWidth - margin * 2;

        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text(`Account Plan: ${plan.companyName}`, margin, 20);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100);
        doc.text(`Confidence: ${plan.confidence.toUpperCase()} | Generated: ${new Date().toLocaleDateString()}`, margin, 30);
        doc.setTextColor(0);

        let y = 45;

        for (const section of plan.sections) {
          if (y > 260) {
            doc.addPage();
            y = 20;
          }

          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          doc.text(section.title, margin, y);
          y += 8;

          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          const lines = doc.splitTextToSize(section.content, maxWidth);
          for (const line of lines) {
            if (y > 270) {
              doc.addPage();
              y = 20;
            }
            doc.text(line, margin, y);
            y += 5;
          }
          y += 10;
        }

        doc.save(`${plan.companyName.replace(/\s+/g, '_')}_account_plan.pdf`);
        return;
      }

      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, format }),
      });

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${plan.companyName.replace(/\s+/g, '_')}_account_plan.${format === 'markdown' ? 'md' : 'json'}`;
      a.click();
      URL.revokeObjectURL(url);
    },
    [plan]
  );

  const savePlan = useCallback(async () => {
    if (!plan) return;
    const url = planId ? `/api/plans/${planId}` : '/api/plans';
    const method = planId ? 'PUT' : 'POST';
    const body = planId 
      ? JSON.stringify({ planData: plan })
      : JSON.stringify({ planData: plan, companyName: plan.companyName });

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body,
    });
  }, [plan, planId]);

  return {
    regenerating,
    editingSection,
    setEditingSection,
    regenerateSection,
    updateSection,
    exportPlan,
    savePlan,
  };
}
