'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AccountPlanSection } from '@/types';
import {
  ChevronDown,
  ChevronUp,
  Pencil,
  RefreshCw,
  Check,
  X,
  Sparkles,
} from 'lucide-react';

interface PlanSectionProps {
  section: AccountPlanSection;
  isRegenerating: boolean;
  onUpdate: (content: string) => void;
  onRegenerate: (instruction: string) => void;
  index: number;
}

export function PlanSection({
  section,
  isRegenerating,
  onUpdate,
  onRegenerate,
  index,
}: PlanSectionProps) {
  const [isOpen, setIsOpen] = useState(index === 0);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(section.content);
  const [showRegenInput, setShowRegenInput] = useState(false);
  const [regenInstruction, setRegenInstruction] = useState('');

  const handleSave = () => {
    onUpdate(editContent);
    setIsEditing(false);
  };

  const handleRegenerate = () => {
    if (regenInstruction.trim()) {
      onRegenerate(regenInstruction.trim());
      setShowRegenInput(false);
      setRegenInstruction('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="card"
      style={{ overflow: 'hidden' }}
    >
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 16px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text-primary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
              flexShrink: 0,
            }}
          />
          <span style={{ fontSize: 14, fontWeight: 600 }}>{section.title}</span>
        </div>
        {isOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
      </button>

      {/* Content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '0 16px 16px',
                borderTop: '1px solid var(--border)',
                paddingTop: 12,
              }}
            >
              {isRegenerating ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '20px 0' }}>
                  <div className="shimmer" style={{ height: 12, borderRadius: 6, width: '60%' }} />
                  <RefreshCw size={14} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
                </div>
              ) : isEditing ? (
                <div>
                  <textarea
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    style={{
                      width: '100%',
                      minHeight: 200,
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-accent)',
                      borderRadius: 8,
                      padding: 12,
                      fontSize: 13,
                      color: 'var(--text-primary)',
                      fontFamily: 'inherit',
                      lineHeight: 1.7,
                      outline: 'none',
                      resize: 'vertical',
                    }}
                  />
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button className="btn-primary" onClick={handleSave} style={{ padding: '7px 14px', fontSize: 12 }}>
                      <Check size={12} style={{ marginRight: 4, display: 'inline' }} />
                      Save
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setIsEditing(false);
                        setEditContent(section.content);
                      }}
                      style={{ padding: '7px 14px', fontSize: 12 }}
                    >
                      <X size={12} style={{ marginRight: 4, display: 'inline' }} />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p
                    style={{
                      fontSize: 13,
                      color: 'var(--text-secondary)',
                      lineHeight: 1.8,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {section.content}
                  </p>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setIsEditing(true);
                        setEditContent(section.content);
                      }}
                      style={{ padding: '6px 12px', fontSize: 11 }}
                    >
                      <Pencil size={11} style={{ marginRight: 4, display: 'inline' }} />
                      Edit
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => setShowRegenInput(!showRegenInput)}
                      style={{ padding: '6px 12px', fontSize: 11, color: 'var(--accent-light)' }}
                    >
                      <Sparkles size={11} style={{ marginRight: 4, display: 'inline' }} />
                      Rewrite
                    </button>
                  </div>

                  <AnimatePresence>
                    {showRegenInput && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        style={{ marginTop: 10, overflow: 'hidden' }}
                      >
                        <input
                          type="text"
                          className="input-field"
                          placeholder="e.g. Make it more concise and focus on enterprise opportunities..."
                          value={regenInstruction}
                          onChange={e => setRegenInstruction(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleRegenerate()}
                          style={{ marginBottom: 8 }}
                        />
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn-primary" onClick={handleRegenerate} style={{ padding: '7px 14px', fontSize: 12 }}>
                            <Sparkles size={11} style={{ marginRight: 4, display: 'inline' }} />
                            Rewrite Section
                          </button>
                          <button
                            className="btn-secondary"
                            onClick={() => setShowRegenInput(false)}
                            style={{ padding: '7px 12px', fontSize: 12 }}
                          >
                            Cancel
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
