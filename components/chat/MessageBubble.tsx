'use client';

import { ChatMessage } from '@/types';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User } from 'lucide-react';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        display: 'flex',
        flexDirection: isUser ? 'row-reverse' : 'row',
        gap: 10,
        alignItems: 'flex-start',
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: isUser
            ? 'linear-gradient(135deg, #6366f1, #4f46e5)'
            : 'linear-gradient(135deg, #1e1e35, #2d2d50)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {isUser ? <User size={14} color="white" /> : <Bot size={14} color="var(--accent-light)" />}
      </div>

      {/* Bubble */}
      <div
        style={{
          maxWidth: '75%',
          padding: '10px 14px',
          borderRadius: isUser ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
          background: isUser
            ? 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(79,70,229,0.15))'
            : 'var(--bg-card)',
          border: '1px solid',
          borderColor: isUser ? 'rgba(99,102,241,0.3)' : 'var(--border)',
          fontSize: 13,
          lineHeight: 1.7,
          color: 'var(--text-primary)',
        }}
      >
        {isUser ? (
          <span>{message.content}</span>
        ) : (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => (
                <p style={{ margin: '0 0 8px', lineHeight: 1.7 }}>{children}</p>
              ),
              strong: ({ children }) => (
                <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{children}</strong>
              ),
              ul: ({ children }) => (
                <ul style={{ paddingLeft: 16, margin: '4px 0' }}>{children}</ul>
              ),
              li: ({ children }) => (
                <li style={{ marginBottom: 4, color: 'var(--text-secondary)' }}>{children}</li>
              ),
              code: ({ children }) => (
                <code
                  style={{
                    background: 'var(--bg-primary)',
                    padding: '1px 5px',
                    borderRadius: 4,
                    fontSize: 12,
                    fontFamily: 'monospace',
                  }}
                >
                  {children}
                </code>
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        )}
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, textAlign: 'right' }}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </motion.div>
  );
}

export function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #1e1e35, #2d2d50)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Bot size={14} color="var(--accent-light)" />
      </div>
      <div
        style={{
          padding: '12px 16px',
          borderRadius: '4px 14px 14px 14px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="typing-dot"
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'var(--accent)',
            }}
          />
        ))}
      </div>
    </div>
  );
}
