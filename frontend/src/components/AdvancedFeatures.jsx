import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Brain, Cpu, TrendingUp, Database, RefreshCw, Zap, Globe, Link2, AlertTriangle } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export function LearningSystem() {
  const [data, setData] = useState(null);
  useEffect(() => {
    axios.get(`${API_URL}/learning/metrics`).then(r => setData(r.data)).catch(() => {});
  }, []);

  if (!data) return <div className="loading-screen"><div className="loading-spinner" /><p>Loading AI metrics...</p></div>;

  return (
    <div className="fade-in gap-grid">
      <div className="three-col">
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <Brain size={28} style={{ color: 'var(--accent-violet)', marginBottom: '0.5rem' }} />
          <span className="cyber-label">Model Version</span>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'JetBrains Mono', color: 'var(--accent-violet)' }}>{data.model_version}</div>
          <p style={{ fontSize: '0.75rem', marginTop: '0.3rem' }}>{data.status}</p>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <Database size={28} style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem' }} />
          <span className="cyber-label">Data Points</span>
          <div className="stat-lg" style={{ color: 'var(--accent-cyan)', fontSize: '1.8rem' }}>{data.total_data_points.toLocaleString()}</div>
          <p style={{ fontSize: '0.75rem', marginTop: '0.3rem' }}>Training samples processed</p>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <Cpu size={28} style={{ color: 'var(--accent-green)', marginBottom: '0.5rem' }} />
          <span className="cyber-label">Model Accuracy</span>
          <div className="stat-lg" style={{ color: 'var(--accent-green)', fontSize: '1.8rem' }}>{data.accuracy.toFixed(1)}%</div>
          <p style={{ fontSize: '0.75rem', marginTop: '0.3rem' }}>Epochs: {data.training_epochs}</p>
        </div>
      </div>

      <div className="glass-panel">
        <span className="cyber-label">Model Improvements (Self-Learning)</span>
        <div style={{ marginTop: '0.8rem' }}>
          {data.improvements.map((imp, i) => (
            <div key={i} className="metric-improvement">
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{imp.area}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Before: {imp.before}% → After: {imp.after}%</div>
              </div>
              <div className="metric-arrow">
                <TrendingUp size={18} style={{ marginRight: 4, verticalAlign: 'text-bottom' }} />
                +{(imp.after - imp.before).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PlatformIntegration({ userId }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    const load = () => axios.get(`${API_URL}/platform/${userId}`).then(r => setData(r.data)).catch(() => {});
    load();
    const i = setInterval(load, 5000);
    return () => clearInterval(i);
  }, [userId]);

  if (!data) return <div className="loading-screen"><div className="loading-spinner" /><p>Loading platform data...</p></div>;

  const ps = data.platform_state;
  const platformClass = ps.platform.toLowerCase();
  const flagColor = ps.risk_flag === 'HIGH_RISK' ? 'var(--accent-red)' : ps.risk_flag === 'ELEVATED' ? 'var(--accent-amber)' : 'var(--accent-green)';

  return (
    <div className="fade-in gap-grid">
      <div className="two-col">
        <div className="glass-panel">
          <span className="cyber-label">Platform Connection</span>
          <div className="platform-card" style={{ marginTop: '0.8rem' }}>
            <div className={`platform-logo platform-${platformClass}`}>{ps.platform[0]}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{ps.platform}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Deliveries today: {ps.delivery_count}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link2 size={14} style={{ color: 'var(--accent-green)' }} />
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-green)', fontWeight: 600 }}>{data.api_status}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <div style={{ flex: 1, padding: '0.8rem', background: 'rgba(15,23,42,0.4)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Risk Flag</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: flagColor, marginTop: '0.3rem' }}>{ps.risk_flag}</div>
            </div>
            <div style={{ flex: 1, padding: '0.8rem', background: 'rgba(15,23,42,0.4)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Latency</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-cyan)', marginTop: '0.3rem' }}>{data.sync_latency}</div>
            </div>
            <div style={{ flex: 1, padding: '0.8rem', background: 'rgba(15,23,42,0.4)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Risk Score</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: flagColor, marginTop: '0.3rem' }}>{data.current_risk}/100</div>
            </div>
          </div>
        </div>

        <div className="glass-panel">
          <span className="cyber-label">Active Features</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.8rem' }}>
            {Object.entries(data.features).map(([key, val]) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(15,23,42,0.3)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'capitalize' }}>{key.replace(/_/g, ' ')}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: val ? 'var(--accent-green)' : 'var(--text-muted)' }}>{val ? '● ENABLED' : '○ DISABLED'}</span>
              </div>
            ))}
          </div>
          {ps.delivery_reduction_pct > 0 && (
            <div style={{ marginTop: '1rem', padding: '0.8rem', background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <AlertTriangle size={18} style={{ color: 'var(--accent-red)' }} />
              <span style={{ fontSize: '0.8rem', color: 'var(--accent-red)', fontWeight: 600 }}>Deliveries reduced by {ps.delivery_reduction_pct}% due to high risk</span>
            </div>
          )}
        </div>
      </div>

      <div className="glass-panel">
        <span className="cyber-label">Integration Activity Log</span>
        <div className="terminal" style={{ height: 120, marginTop: '0.5rem' }}>
          {data.integration_logs.map((log, i) => (
            <div key={i} className="terminal-line">{log}</div>
          ))}
          <div className="terminal-line info">[{new Date().toLocaleTimeString()}] Sync heartbeat OK — {data.sync_latency}</div>
        </div>
      </div>
    </div>
  );
}
