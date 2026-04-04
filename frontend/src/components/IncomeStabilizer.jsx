import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Wallet, TrendingUp, TrendingDown, Zap, Target, Flame } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function IncomeStabilizer({ userId }) {
  const [data, setData] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const [simIncome, setSimIncome] = useState(500);

  useEffect(() => {
    axios.get(`${API_URL}/system-state/${userId}`).then(r => setData(r.data.income_stabilizer)).catch(() => {});
  }, [userId]);

  const toggle = async () => {
    try {
      const r = await axios.post(`${API_URL}/income-stabilizer/toggle/${userId}`);
      setData(r.data.income_stabilizer);
    } catch {}
  };

  const simulate = async () => {
    try {
      const r = await axios.post(`${API_URL}/income-stabilizer/simulate/${userId}`, { income: simIncome });
      setData(r.data.income_stabilizer);
      setSimResult(r.data);
    } catch {}
  };

  if (!data) return <div className="loading-screen"><div className="loading-spinner" /><p>Loading...</p></div>;

  const isActive = data.mode === 'active';

  return (
    <div className="fade-in gap-grid">
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <span className="cyber-label">Income Stabilizer</span>
            <h2 style={{ margin: 0 }}>Smart Income Smoothing</h2>
            <p style={{ fontSize: '0.8rem' }}>Auto-save on good days, auto-payout on bad days</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: isActive ? 'var(--accent-green)' : 'var(--text-muted)' }}>
              {isActive ? 'ACTIVE' : 'INACTIVE'}
            </span>
            <label className="toggle-switch" onClick={toggle}>
              <input type="checkbox" checked={isActive} readOnly />
              <span className="toggle-track" />
              <span className="toggle-thumb" />
            </label>
          </div>
        </div>

        <div className="three-col">
          <div className="stabilizer-card">
            <div>
              <Wallet size={22} style={{ color: 'var(--accent-cyan)' }} />
            </div>
            <div className="stabilizer-stat">
              <div className="stat-value" style={{ color: 'var(--accent-cyan)' }}>₹{data.wallet_balance.toFixed(0)}</div>
              <div className="stat-label">Wallet Balance</div>
            </div>
          </div>
          <div className="stabilizer-card">
            <div>
              <TrendingUp size={22} style={{ color: 'var(--accent-green)' }} />
            </div>
            <div className="stabilizer-stat">
              <div className="stat-value" style={{ color: 'var(--accent-green)' }}>₹{data.total_saved.toFixed(0)}</div>
              <div className="stat-label">Total Saved</div>
            </div>
          </div>
          <div className="stabilizer-card">
            <div>
              <TrendingDown size={22} style={{ color: 'var(--accent-amber)' }} />
            </div>
            <div className="stabilizer-stat">
              <div className="stat-value" style={{ color: 'var(--accent-amber)' }}>₹{data.total_payouts.toFixed(0)}</div>
              <div className="stat-label">Total Payouts</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Target size={16} style={{ color: 'var(--accent-violet)' }} />
            <span style={{ fontSize: '0.85rem' }}>Daily Target: <strong>₹{data.daily_target}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Flame size={16} style={{ color: 'var(--accent-orange)' }} />
            <span style={{ fontSize: '0.85rem' }}>Streak: <strong>{data.streak_days} days</strong></span>
          </div>
        </div>
      </div>

      <div className="two-col">
        <div className="glass-panel">
          <span className="cyber-label">Simulate a Day's Income</span>
          <p style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>Test how the stabilizer works with different income levels</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>₹</span>
            <input type="range" min="100" max="2000" step="50" value={simIncome} onChange={e => setSimIncome(Number(e.target.value))}
              style={{ flex: 1, background: 'transparent' }} />
            <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '1.2rem', minWidth: 60, color: simIncome >= data.daily_target ? 'var(--accent-green)' : 'var(--accent-red)' }}>
              ₹{simIncome}
            </span>
          </div>
          <div style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Target: ₹{data.daily_target} | {simIncome >= data.daily_target ? '📈 Above target — surplus will be saved' : '📉 Below target — deficit payout triggered'}
          </div>
          <button className="cyber-btn" onClick={simulate} style={{ fontSize: '0.9rem' }}>
            <Zap size={16} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 6 }} />
            Simulate Day
          </button>
        </div>

        {simResult && (
          <div className="glass-panel fade-in" style={{ borderColor: simResult.action === 'SAVED' ? 'rgba(52,211,153,0.3)' : 'rgba(251,191,36,0.3)' }}>
            <span className="cyber-label">Simulation Result</span>
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Day Income: ₹{simResult.day_income.toFixed(0)}</div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'JetBrains Mono',
                color: simResult.action === 'SAVED' ? 'var(--accent-green)' : 'var(--accent-amber)' }}>
                {simResult.action === 'SAVED' ? '↑' : '↓'} ₹{simResult.amount.toFixed(0)}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '0.5rem',
                color: simResult.action === 'SAVED' ? 'var(--accent-green)' : 'var(--accent-amber)' }}>
                {simResult.action === 'SAVED' ? 'Saved to wallet' : 'Paid from wallet'}
              </div>
              <div style={{ marginTop: '1rem', padding: '0.8rem', background: 'rgba(15,23,42,0.4)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                Net Income: <strong style={{ color: 'var(--accent-cyan)' }}>₹{simResult.net_income.toFixed(0)}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
