import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, TrendingDown, Clock, Sun, CloudRain, AlertTriangle } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function RiskForecast({ userId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/forecast/${userId}`).then(r => setData(r.data)).catch(() => {});
  }, [userId]);

  if (!data) return <div className="loading-screen"><div className="loading-spinner" /><p>Loading forecast...</p></div>;

  return (
    <div className="fade-in gap-grid">
      <div className="three-col">
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <span className="cyber-label">Tomorrow's Risk</span>
          <div className="stat-lg" style={{ color: data.tomorrow_risk > 50 ? 'var(--accent-red)' : data.tomorrow_risk > 30 ? 'var(--accent-amber)' : 'var(--accent-green)' }}>
            {data.tomorrow_risk}%
          </div>
          <p style={{ fontSize: '0.8rem', marginTop: '0.3rem' }}>Predicted avg risk level</p>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <span className="cyber-label">Income Impact</span>
          <div className="stat-lg" style={{ color: 'var(--accent-red)' }}>
            <TrendingDown size={24} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
            {data.tomorrow_income_impact}
          </div>
          <p style={{ fontSize: '0.8rem', marginTop: '0.3rem' }}>Expected loss per hour</p>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <span className="cyber-label">Best Window</span>
          <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-green)', marginTop: '0.5rem' }}>
            <Clock size={20} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
            {data.best_window}
          </div>
          <p style={{ fontSize: '0.8rem', marginTop: '0.3rem' }}>Highest demand period</p>
        </div>
      </div>

      <div className="glass-panel">
        <span className="cyber-label">24-Hour Risk Timeline</span>
        <div className="forecast-timeline">
          {data.forecast.slice(0, 24).map((f, i) => {
            const cls = f.risk_pct > 60 ? 'high-risk' : f.risk_pct > 30 ? 'med-risk' : 'low-risk';
            return (
              <div key={i} className={`forecast-hour ${cls}`}>
                <div className="fh-time">{f.hour}</div>
                <div className="fh-risk">{Math.round(f.risk_pct)}</div>
                <div className="fh-rec">{f.recommendation}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="two-col">
        <div className="glass-panel">
          <span className="cyber-label">Risk Factors Over Time</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
            {data.forecast.slice(0, 8).map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.5rem 0.8rem', background: 'rgba(15,23,42,0.3)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ width: 65, fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>{f.hour}</span>
                <div style={{ flex: 1, display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <CloudRain size={13} style={{ color: 'var(--accent-cyan)' }} />
                  <span style={{ fontSize: '0.75rem', width: 30 }}>{Math.round(f.rain_pct)}%</span>
                  <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${f.rain_pct}%`, background: 'var(--accent-cyan)', borderRadius: 2 }} />
                  </div>
                </div>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: f.income_impact < -400 ? 'var(--accent-red)' : 'var(--text-muted)' }}>₹{f.income_impact}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-panel">
          <span className="cyber-label">Demand Forecast</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
            {data.forecast.slice(0, 8).map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.5rem 0.8rem', background: 'rgba(15,23,42,0.3)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ width: 65, fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>{f.hour}</span>
                <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${f.demand_pct}%`, background: f.demand_pct > 60 ? 'var(--accent-green)' : 'var(--accent-amber)', borderRadius: 3 }} />
                </div>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, fontFamily: 'JetBrains Mono', color: f.demand_pct > 60 ? 'var(--accent-green)' : 'var(--accent-amber)' }}>{Math.round(f.demand_pct)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
