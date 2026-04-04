import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, CloudRain, Car, AlertTriangle, CheckCircle } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function RiskHeatmap({ userId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try { const r = await axios.get(`${API_URL}/heatmap/${userId}`); setData(r.data); } catch {}
    };
    load();
    const i = setInterval(load, 8000);
    return () => clearInterval(i);
  }, [userId]);

  if (!data) return <div className="loading-screen"><div className="loading-spinner" /><p>Loading heatmap...</p></div>;

  const getColor = (level) => level === 'high' ? 'var(--accent-red)' : level === 'medium' ? 'var(--accent-amber)' : 'var(--accent-green)';
  const getIcon = (level) => level === 'high' ? <AlertTriangle size={18} /> : level === 'medium' ? <CloudRain size={18} /> : <CheckCircle size={18} />;

  return (
    <div className="fade-in gap-grid">
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <span className="cyber-label">Hyperlocal Risk Heatmap</span>
            <h2 style={{ margin: 0 }}>{data.city} — Live Risk Zones</h2>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'JetBrains Mono', color: data.overall_risk > 50 ? 'var(--accent-red)' : data.overall_risk > 30 ? 'var(--accent-amber)' : 'var(--accent-green)' }}>
              {data.overall_risk}%
            </div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>City Risk</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
          {['low', 'medium', 'high'].map(level => {
            const count = data.zones.filter(z => z.level === level).length;
            return (
              <div key={level} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: getColor(level) }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'capitalize' }}>{level} ({count})</span>
              </div>
            );
          })}
        </div>

        <div className="heatmap-grid">
          {data.zones.map((zone, i) => (
            <div key={i} className={`zone-card ${zone.level}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={16} style={{ color: getColor(zone.level) }} />
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{zone.name}</span>
                </div>
                <span style={{ color: getColor(zone.level) }}>{getIcon(zone.level)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                <span>Risk: <strong style={{ color: getColor(zone.level) }}>{zone.risk_score}%</strong></span>
                <span>Orders: {zone.active_orders}</span>
              </div>
              <div className="risk-bar-container">
                <div className="risk-bar-fill" style={{ width: `${zone.risk_score}%`, background: getColor(zone.level) }} />
              </div>
              <div style={{ marginTop: '0.5rem', display: 'flex', gap: '1rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                <span><CloudRain size={12} style={{ verticalAlign: 'text-bottom' }} /> {zone.rain}%</span>
                <span><Car size={12} style={{ verticalAlign: 'text-bottom' }} /> {zone.traffic}</span>
              </div>
              <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', fontWeight: 600, color: getColor(zone.level) }}>{zone.recommendation}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
