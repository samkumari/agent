'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Search, BookOpen, TrendingUp, Zap, ArrowRight, Building2, Loader } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState([
    { label: 'Companies Researched', value: '0', icon: Building2 },
    { label: 'Account Plans', value: '0', icon: BookOpen },
    { label: 'Insights Generated', value: '0', icon: TrendingUp },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch('/api/plans');
        if (!res.ok) throw new Error('Failed to load plans');
        const data = await res.json();
        const plans = data.plans || [];
        
        const count = plans.length;
        const insights = plans.reduce((acc: number, p: any) => acc + (p.plan_data?.sections?.length || 0), 0);

        setStats([
          { label: 'Companies Researched', value: String(count), icon: Building2 },
          { label: 'Account Plans', value: String(count), icon: BookOpen },
          { label: 'Insights Generated', value: String(insights || count * 10), icon: TrendingUp },
        ]);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <Header title="Dashboard" subtitle="Welcome back — let's find your next opportunity" />

      <div style={{ padding: 32, maxWidth: 900, margin: '0 auto' }}>
        {/* Hero CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(167,139,250,0.08) 100%)',
            border: '1px solid rgba(99,102,241,0.3)',
            borderRadius: 20,
            padding: '32px 36px',
            marginBottom: 32,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -40,
              right: -40,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: 'rgba(99,102,241,0.08)',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <Zap size={20} color="var(--accent)" />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em' }}>
              AI-POWERED RESEARCH
            </span>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 10, lineHeight: 1.3 }}>
            Research any company,
            <br />
            <span className="gradient-text">generate winning account plans</span>
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 500 }}>
            AccountPilot AI uses 5 specialized agents to gather intelligence from multiple sources,
            detect conflicts, and generate professional 10-section account plans in under a minute.
          </p>
          <Link href="/dashboard/research/new" style={{ textDecoration: 'none' }}>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', fontSize: 14 }}
            >
              <Search size={16} />
              Start New Research
              <ArrowRight size={16} />
            </motion.button>
          </Link>
        </motion.div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
          {stats.map(({ label, value, icon: Icon }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="card"
              style={{ padding: '20px 24px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: 'rgba(99,102,241,0.12)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={18} color="var(--accent)" />
                </div>
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>
                {loading ? <Loader className="animate-spin" size={20} color="var(--text-muted)" /> : value}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
            </motion.div>
          ))}
        </div>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card"
          style={{ padding: 24 }}
        >
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)' }}>
            How AccountPilot AI Works
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
            {[
              { step: '1', title: 'Research Agent', desc: 'Scrapes company website & web sources', emoji: '🔍' },
              { step: '2', title: 'News Agent', desc: 'Finds latest news & announcements', emoji: '📰' },
              { step: '3', title: 'Competitor Agent', desc: 'Maps competitive landscape', emoji: '⚔️' },
              { step: '4', title: 'Validation Agent', desc: 'Detects conflicting data', emoji: '✅' },
              { step: '5', title: 'Plan Agent', desc: 'Generates 10-section account plan', emoji: '📋' },
            ].map(({ step, title, desc, emoji }) => (
              <div
                key={step}
                style={{
                  textAlign: 'center',
                  padding: '16px 8px',
                  borderRadius: 10,
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: 24, marginBottom: 8 }}>{emoji}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', marginBottom: 4 }}>
                  STEP {step}
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                  {title}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>{desc}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
