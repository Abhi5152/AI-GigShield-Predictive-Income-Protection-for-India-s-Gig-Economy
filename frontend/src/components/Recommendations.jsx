import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Lightbulb, MapPin, TrendingUp, Clock } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function Recommendations({ userId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = () => axios.get(`${API_URL}/recommendations/${userId}`).then(r => setData(r.data)).catch(() => {});
    load();
    const i = setInterval(load, 10000);
    return () => clearInterval(i);
  }, [userId]);

  if (!data) return <div className="loading-screen"><div className="loading-spinner" /><p>Loading recommendations...</p></div>;

  return (
    <div className="fade-in two-col">
      <div className="gap-grid">
        <div className="glass-panel">
          <span className="cyber-label">AI Work Recommendations</span>
          <p style={{ fontSize: '0.85rem', marginBottom: '1.2rem' }}>Real-time suggestions based on weather, demand, and traffic</p>
          {data.recommendations.map((rec, i) => (
            <div key={i} className={`rec-card ${rec.type}`}>
              <div className="rec-icon">
                <Lightbulb size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '0.95rem', margin: 0, marginBottom: '0.3rem', color: 'var(--text-primary)' }}>{rec.title}</h3>
                <p style={{ fontSize: '0.8rem', margin: 0, marginBottom: '0.4rem' }}>{rec.detail}</p>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: rec.type === 'warning' ? 'var(--accent-red)' : rec.type === 'caution' ? 'var(--accent-amber)' : 'var(--accent-green)' }}>
                  → {rec.action}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="gap-grid">
        <div className="glass-panel">
          <span className="cyber-label">Demand Hotspots</span>
          {data.demand_areas.map((area, i) => (
            <div key={i} className="demand-row">
              <MapPin size={16} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
              <span style={{ fontWeight: 700, flex: 1 }}>{area.area}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, fontFamily: 'JetBrains Mono', color: area.demand > 70 ? 'var(--accent-green)' : 'var(--text-secondary)' }}>
                    {area.demand}/100
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Demand</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, fontFamily: 'JetBrains Mono', color: 'var(--accent-amber)' }}>
                    {area.surge.toFixed(1)}x
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Surge</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="glass-panel">
          <span className="cyber-label">Optimal Work Hours</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
            {data.optimal_hours.map((h, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.7rem 1rem', background: 'rgba(15,23,42,0.3)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                <Clock size={16} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{h.slot}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{h.label}</div>
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 0.6rem', borderRadius: 12,
                  background: h.demand === 'Very High' ? 'rgba(52,211,153,0.15)' : h.demand === 'High' ? 'rgba(56,189,248,0.15)' : h.demand === 'Medium' ? 'rgba(251,191,36,0.15)' : 'rgba(255,255,255,0.05)',
                  color: h.demand === 'Very High' ? 'var(--accent-green)' : h.demand === 'High' ? 'var(--accent-cyan)' : h.demand === 'Medium' ? 'var(--accent-amber)' : 'var(--text-muted)'
                }}>{h.demand}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
