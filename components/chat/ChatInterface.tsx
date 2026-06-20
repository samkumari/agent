'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, RotateCcw } from 'lucide-react';
import { ChatMessage, ConflictInfo } from '@/types';
import { MessageBubble, TypingIndicator } from './MessageBubble';
import { ConflictDialog } from './ConflictDialog';
import { VoiceInput } from './VoiceInput';
import { ResearchTimeline } from '@/components/research/ResearchTimeline';
import { ResearchProgress } from '@/types';
import { extractCompanyName, generateId } from '@/lib/utils/export';

const SUGGESTIONS = [
  'Research Microsoft',
  'Analyze NVIDIA',
  'Create an account plan for Salesforce',
  'Research OpenAI',
  'Analyze Snowflake',
];

interface ChatInterfaceProps {
  messages: ChatMessage[];
  progress: ResearchProgress[];
  status: string;
  conflictInfo: ConflictInfo | null;
  onSendMessage: (content: string) => void;
  onContinueResearch: () => void;
  onReset: () => void;
}

export function ChatInterface({
  messages,
  progress,
  status,
  conflictInfo,
  onSendMessage,
  onContinueResearch,
  onReset,
}: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isLoading = status === 'researching';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, progress]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput('');
    onSendMessage(text);
  }, [input, isLoading, onSendMessage]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceTranscript = (text: string) => {
    setInput(text);
    inputRef.current?.focus();
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'var(--bg-primary)',
      }}
    >
      {/* Research Timeline */}
      <AnimatePresence>
        {progress.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <ResearchTimeline progress={progress} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', marginTop: 60 }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(167,139,250,0.1))',
                border: '1px solid rgba(99,102,241,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                boxShadow: '0 0 40px rgba(99,102,241,0.15)',
              }}
            >
              <Sparkles size={28} color="var(--accent)" />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
              <span className="gradient-text">AccountPilot AI</span>
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 28, maxWidth: 400, margin: '0 auto 28px' }}>
              Research any company and generate comprehensive account plans with AI-powered multi-agent analysis.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {SUGGESTIONS.map((s) => (
                <motion.button
                  key={s}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onSendMessage(s)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 20,
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 500,
                    transition: 'all 0.2s',
                  }}
                >
                  {s}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {messages.map((msg) => (
          <div key={msg.id}>
            <MessageBubble message={msg} />
            {/* Conflict dialog after assistant message that mentions conflict */}
            {msg.role === 'assistant' && conflictInfo?.hasConflicts && status === 'conflict' && (
              <div style={{ marginTop: 8, marginLeft: 40 }}>
                <ConflictDialog
                  conflictInfo={conflictInfo}
                  onContinue={onContinueResearch}
                  onInvestigate={() => onSendMessage('Please investigate the conflicting information further before generating the plan.')}
                  isLoading={isLoading}
                />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <TypingIndicator />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div
        style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--border)',
          background: 'var(--bg-secondary)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 10,
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: '10px 14px',
            transition: 'border-color 0.2s',
          }}
          onFocusCapture={e => {
            (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--accent)';
            (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)';
          }}
          onBlurCapture={e => {
            (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
            (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Research a company, ask about competitors, request an account plan..."
            disabled={isLoading}
            rows={1}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: 14,
              fontFamily: 'inherit',
              resize: 'none',
              lineHeight: 1.6,
              maxHeight: 120,
              overflow: 'auto',
            }}
            onInput={e => {
              const el = e.currentTarget;
              el.style.height = 'auto';
              el.style.height = Math.min(el.scrollHeight, 120) + 'px';
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <VoiceInput onTranscript={handleVoiceTranscript} />
            {messages.length > 0 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onReset}
                title="New conversation"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={14} />
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: isLoading ? 1 : 1.05 }}
              whileTap={{ scale: isLoading ? 1 : 0.95 }}
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="btn-primary"
              style={{
                width: 36,
                height: 36,
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 8,
                flexShrink: 0,
              }}
            >
              <Send size={14} />
            </motion.button>
          </div>
        </div>
        <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
          AccountPilot AI uses multiple agents to research companies. Results may take 30–60 seconds.
        </p>
      </div>
    </div>
  );
}
