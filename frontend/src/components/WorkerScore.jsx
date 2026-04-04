import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Award, TrendingUp, ShieldCheck, Star } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function WorkerScore({ userId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/worker-score/${userId}`).then(r => setData(r.data)).catch(() => {});
  }, [userId]);

  if (!data) return <div className="loading-screen"><div className="loading-spinner" /><p>Loading score...</p></div>;

  const score = data.overall_score || 0;
  const circumference = 2 * Math.PI * 72;
  const offset = circumference - (score / 100) * circumference;
  const tierColors = { PLATINUM: 'var(--accent-violet)', GOLD: 'var(--accent-amber)', SILVER: 'var(--text-secondary)', BRONZE: 'var(--accent-orange)' };
  const col = tierColors[data.tier] || 'var(--accent-cyan)';

  const bars = [
    { label: 'Activity', value: data.activity_score, color: 'var(--accent-cyan)' },
    { label: 'Claims', value: data.claim_history_score, color: 'var(--accent-green)' },
    { label: 'Consistency', value: data.consistency_score, color: 'var(--accent-violet)' },
    { label: 'Risk (inv)', value: 100 - data.risk_exposure_score, color: 'var(--accent-amber)' },
  ];

  return (
    <div className="fade-in two-col">
      <div className="glass-panel" style={{ textAlign: 'center' }}>
        <span className="cyber-label">Digital Worker Profile</span>
        <div className="score-ring-container">
          <div className="score-ring">
            <svg width="180" height="180">
              <circle cx="90" cy="90" r="72" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <circle cx="90" cy="90" r="72" fill="none" stroke={col} strokeWidth="8"
                strokeDasharray={circumference} strokeDashoffset={offset}
                strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
            </svg>
            <div className="score-value">
              <div className="score-number" style={{ color: col }}>{Math.round(score)}</div>
              <div className="score-label">GigScore™</div>
            </div>
          </div>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <span className={`tier-badge tier-${data.tier}`}><Star size={14} /> {data.tier} TIER</span>
        </div>
        {data.tier !== 'PLATINUM' && (
          <p style={{ marginTop: '1rem', fontSize: '0.8rem' }}>
            <strong>{data.points_to_next.toFixed(1)}</strong> points to <strong>{data.next_tier}</strong>
          </p>
        )}
      </div>

      <div className="gap-grid">
        <div className="glass-panel">
          <span className="cyber-label">Score Breakdown</span>
          <div className="score-bars">
            {bars.map((b, i) => (
              <div key={i} className="score-bar-row">
                <span className="score-bar-label">{b.label}</span>
                <div className="score-bar-track">
                  <div className="score-bar-value" style={{ width: `${b.value}%`, background: b.color }} />
                </div>
                <span className="score-bar-pct" style={{ color: b.color }}>{b.value.toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel">
          <span className="cyber-label">Tier Benefits</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
            {data.benefits.map((b, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.6rem 0.8rem', background: 'rgba(15,23,42,0.4)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                <ShieldCheck size={16} style={{ color: col, flexShrink: 0 }} />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
