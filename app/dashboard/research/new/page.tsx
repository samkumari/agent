'use client';

import { useCallback } from 'react';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { AccountPlanView } from '@/components/plan/AccountPlanView';
import { RightPanel } from '@/components/layout/RightPanel';
import { Header } from '@/components/layout/Header';
import { useResearch } from '@/hooks/useResearch';
import { extractCompanyName, generateId } from '@/lib/utils/export';
import { ChatMessage } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';

export default function NewResearchPage() {
  const {
    status,
    progress,
    messages,
    plan,
    conflictInfo,
    sources,
    currentCompany,
    startResearch,
    continueResearch,
    addMessage,
    setPlan,
    reset,
  } = useResearch();

  const handleSendMessage = useCallback(
    (content: string) => {
      addMessage('user', content);

      // Try to extract company name and start research
      const companyName = extractCompanyName(content);

      if (companyName) {
        addMessage(
          'assistant',
          `Great! I'll research **${companyName}** for you right away. I'm deploying 5 specialized agents:\n\n• 🔍 **Research Agent** — scanning website & web sources\n• 📰 **News Agent** — finding latest updates\n• ⚔️ **Competitor Agent** — mapping competitive landscape\n• ✅ **Validation Agent** — checking data consistency\n• 📋 **Plan Agent** — generating your account plan\n\nThis typically takes 30–60 seconds...`
        );
        startResearch(companyName);
      } else {
        // Generic response for non-research queries
        addMessage(
          'assistant',
          `I'm AccountPilot AI, your B2B research assistant! To get started, just tell me which company you'd like to research. For example:\n\n- "Research Microsoft"\n- "Create an account plan for Salesforce"\n- "Analyze NVIDIA"\n\nI'll deploy multiple AI agents to gather intelligence and generate a comprehensive account plan.`
        );
      }
    },
    [addMessage, startResearch]
  );

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Main: Chat + Plan */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Header
          title={currentCompany ? `Research: ${currentCompany}` : 'New Research'}
          subtitle={status === 'researching' ? 'Agents are working...' : status === 'complete' ? 'Research complete' : 'Ask about any company'}
        />

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Chat panel */}
          <div style={{ flex: plan ? '0 0 420px' : '1', borderRight: plan ? '1px solid var(--border)' : 'none', overflow: 'hidden' }}>
            <ChatInterface
              messages={messages}
              progress={progress}
              status={status}
              conflictInfo={conflictInfo}
              onSendMessage={handleSendMessage}
              onContinueResearch={continueResearch}
              onReset={reset}
            />
          </div>

          {/* Plan panel */}
          <AnimatePresence>
            {plan && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 'auto', opacity: 1, flex: 1 }}
                exit={{ width: 0, opacity: 0 }}
                style={{ overflow: 'hidden', flex: 1 }}
              >
                <AccountPlanView plan={plan} onPlanUpdate={setPlan} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right panel */}
      <RightPanel plan={plan} sources={sources} companyName={currentCompany} />
    </div>
  );
}
