'use client';

import { Header } from '@/components/layout/Header';
import { useTheme } from '@/app/providers';
import { motion } from 'framer-motion';
import { Sun, Moon, Key, Bell, Shield } from 'lucide-react';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <Header title="Settings" subtitle="Customize your AccountPilot AI experience" />
      <div style={{ padding: 32, maxWidth: 600, margin: '0 auto' }}>
        {[
          {
            section: 'Appearance',
            icon: Sun,
            items: [
              {
                label: 'Theme',
                description: 'Choose between dark and light mode',
                control: (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={toggleTheme}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 14px',
                      borderRadius: 8,
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  >
                    {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                    {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                  </motion.button>
                ),
              },
            ],
          },
          {
            section: 'API Keys',
            icon: Key,
            items: [
              {
                label: 'Configuration',
                description: 'API keys are configured via environment variables (.env.local). See the README for setup instructions.',
                control: null,
              },
            ],
          },
          {
            section: 'About',
            icon: Shield,
            items: [
              {
                label: 'AccountPilot AI',
                description: 'Version 1.0.0 • Built with Next.js 15, LangGraph, OpenAI GPT-4o, Tavily, and Supabase.',
                control: null,
              },
            ],
          },
        ].map(({ section, icon: Icon, items }) => (
          <motion.div
            key={section}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
            style={{ marginBottom: 16, overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '14px 20px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Icon size={16} color="var(--accent)" />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                {section}
              </span>
            </div>
            {items.map(({ label, description, control }) => (
              <div
                key={label}
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                    {label}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {description}
                  </div>
                </div>
                {control}
              </div>
            ))}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
