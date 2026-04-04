import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Network, Activity, Battery, ShieldAlert, CheckCircle2, Lock, Cpu, Gauge, Zap } from 'lucide-react';

const API_URL = 'http://localhost:8000';

function WifiIcon({ pulse }) {
  const [op, setOp] = useState(1);
  useEffect(() => {
    if (!pulse) return;
    const i = setInterval(() => setOp(o => o === 1 ? 0.3 : 1), 800);
    return () => clearInterval(i);
  }, [pulse]);
  return <Network size={16} style={{ opacity: pulse ? op : 0.2, transition: '0.3s', color: 'var(--accent-cyan)' }} />;
}

export default function CoreDashboard({ sysState, userId, fetchState }) {
  const navigate = useNavigate();
  const terminalRef = useRef(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [sysState?.logs]);

  const deployContract = async () => {
    try {
      await axios.post(`${API_URL}/buy-policy`, { user_id: userId });
      fetchState(userId);
    } catch { alert('Contract deployment failed'); }
  };

  const executeSim = async (type) => {
    let payload = {};
    if (type === 'storm') payload = { rain_intensity: 95, aqi_level: 110 };
    if (type === 'gridlock') payload = { traffic_index: 98, speed_kmh: 0 };
    if (type === 'battery_fail') payload = { device_battery: 1 };
    if (type === 'spoof_attack') payload = { traffic_index: 95, speed_kmh: 120 };
    if (type === 'normal') payload = { rain_intensity: 0, aqi_level: 50, traffic_index: 20, speed_kmh: 45, device_battery: 88 };
    await axios.post(`${API_URL}/monitor/simulate/${userId}`, payload);
  };

  if (!sysState || !sysState.premium_live) return (
    <div className="loading-screen"><div className="loading-spinner" /><h2>SYNCHRONIZING NEURAL LINK...</h2></div>
  );

  const active = sysState.policy?.status === 'active';
  const claimed = sysState.claim !== null && sysState.claim !== undefined;
  const wr = sysState.weighted_risk || 0;
  const rb = sysState.risk_breakdown || {};

  const riskColor = wr > 60 ? 'var(--accent-red)' : wr > 30 ? 'var(--accent-amber)' : 'var(--accent-green)';

  return (
    <div className="dashboard-grid fade-in">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="glass-panel">
          <span className="cyber-label">Worker Profile</span>
          <h2 style={{ marginBottom: '0.3rem' }}>{sysState.user.name}</h2>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '0.3rem' }}>
            {sysState.platform_state && (
              <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 0.7rem', borderRadius: 12, background: 'rgba(56,189,248,0.12)', color: 'var(--accent-cyan)', border: '1px solid rgba(56,189,248,0.2)' }}>
                {sysState.platform_state.platform} Driver
              </span>
            )}
            <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 0.7rem', borderRadius: 12, background: 'rgba(167,139,250,0.12)', color: 'var(--accent-violet)', border: '1px solid rgba(167,139,250,0.2)' }}>
              {sysState.user.vehicle_type}
            </span>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 0.7rem', borderRadius: 12, background: 'rgba(45,212,191,0.12)', color: 'var(--accent-teal)', border: '1px solid rgba(45,212,191,0.2)' }}>
              {sysState.user.work_mode.replace(/_/g, ' ')}
            </span>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <span className="cyber-label">AI Risk Baseline</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div className="risk-bar-container" style={{ flex: 1 }}>
                <div className="risk-bar-fill" style={{ width: `${sysState.user.base_risk}%`, background: sysState.user.base_risk > 50 ? 'var(--accent-red)' : 'var(--accent-teal)' }} />
              </div>
              <span style={{ fontWeight: 700, fontFamily: 'JetBrains Mono' }}>{sysState.user.base_risk}/100</span>
            </div>
          </div>

          {/* Feature 6: Weighted Risk Display */}
          <div style={{ marginTop: '1.5rem' }}>
            <span className="cyber-label">Weighted Composite Risk</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.8rem' }}>
              <Gauge size={22} style={{ color: riskColor }} />
              <span style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'JetBrains Mono', color: riskColor }}>{wr}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/100 (threshold: 30)</span>
            </div>
            {Object.entries(rb).slice(0, 4).map(([key, val]) => (
              <div key={key} className="weight-bar-row">
                <span className="weight-label">{key}</span>
                <div className="weight-track">
                  <div className="weight-fill" style={{ width: `${Math.min(val.contribution * 3, 100)}%`, background: val.exceeded_threshold ? 'var(--accent-red)' : 'var(--accent-cyan)' }} />
                </div>
                <span className="weight-pct" style={{ color: val.exceeded_threshold ? 'var(--accent-red)' : 'var(--text-secondary)' }}>{val.contribution}</span>
              </div>
            ))}
          </div>

          {!active && !claimed && (
            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
              <span className="cyber-label">Live Surge Premium</span>
              <h1 style={{ fontSize: '2.2rem', marginBottom: '0.3rem' }}>
                ₹{sysState.premium_live.live_premium} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>/ WK</span>
              </h1>
              {sysState.premium_live.worker_score_discount > 0 && (
                <p style={{ color: 'var(--accent-green)', fontSize: '0.8rem', fontWeight: 600 }}>
                  🎯 Worker Score Discount: -₹{sysState.premium_live.worker_score_discount}
                </p>
              )}
              <p style={{ color: 'var(--accent-cyan)', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: 600 }}>
                Coverage: ₹{sysState.premium_live.coverage}
              </p>
              <button className="cyber-btn" onClick={deployContract}>Deploy Smart Contract</button>
            </div>
          )}

          {active && (
            <div style={{ marginTop: '1.5rem' }}>
              <div className="status-active"><Lock size={16} /> CONTRACT ACTIVE</div>
              <div className="contract-box">
                <span className="cyber-label" style={{ color: 'var(--accent-cyan)' }}>Blockchain Hash</span>
                <div className="hash">{sysState.policy.contract_hash}</div>
                <div style={{ marginTop: '0.8rem', fontSize: '0.8rem', fontWeight: 600 }}>Locked: ₹{sysState.policy.premium_locked}</div>
              </div>
            </div>
          )}
        </div>

        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <span className="cyber-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>AI Neural Logs</span><WifiIcon pulse={active} />
          </span>
          <div className="terminal" ref={terminalRef}>
            {sysState.logs?.length > 0 ? sysState.logs.map((log, i) => {
              let cls = 'terminal-line';
              if (log.includes('WARNING') || log.includes('ANOMALY')) cls += ' warning';
              else if (log.includes('SUCCESS') || log.includes('Verified')) cls += ' info';
              return <div key={i} className={cls}>{log}</div>;
            }) : <div style={{ opacity: 0.5 }}>&gt; Awaiting kinetic triggers...</div>}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="glass-panel">
          <span className="cyber-label">Live IoT Telemetry</span>
          <div className="telemetry-grid">
            <div className="tel-box">
              <Activity size={22} style={{ color: 'var(--accent-cyan)' }} />
              <div className="tel-value">{sysState.telemetry.speed_kmh} <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>KM/H</span></div>
            </div>
            <div className="tel-box" style={{ borderColor: sysState.telemetry.rain_intensity > 80 ? 'var(--accent-red)' : '' }}>
              <ShieldAlert size={22} style={{ color: sysState.telemetry.rain_intensity > 60 ? 'var(--accent-red)' : 'var(--accent-cyan)' }} />
              <div className="tel-value">{sysState.telemetry.rain_intensity}%</div>
              <span className="cyber-label" style={{ marginTop: '0.4rem', color: 'var(--text-muted)' }}>Rain</span>
            </div>
            <div className="tel-box">
              <Battery size={22} style={{ color: sysState.telemetry.device_battery < 15 ? 'var(--accent-red)' : 'var(--accent-cyan)' }} />
              <div className="tel-value">{sysState.telemetry.device_battery}%</div>
              <span className="cyber-label" style={{ marginTop: '0.4rem', color: 'var(--text-muted)' }}>Power</span>
            </div>
            <div className="tel-box">
              <Network size={22} style={{ color: 'var(--accent-amber)' }} />
              <div className="tel-value">{sysState.telemetry.traffic_index}</div>
              <span className="cyber-label" style={{ marginTop: '0.4rem', color: 'var(--text-muted)' }}>Traffic</span>
            </div>
            <div className="tel-box">
              <Cpu size={22} style={{ color: 'var(--accent-amber)' }} />
              <div className="tel-value">{sysState.telemetry.aqi_level}</div>
              <span className="cyber-label" style={{ marginTop: '0.4rem', color: 'var(--text-muted)' }}>AQI</span>
            </div>
            <div className="tel-box">
              <Activity size={22} style={{ color: 'var(--accent-pink)' }} />
              <div className="tel-value">{sysState.telemetry.heart_rate}</div>
              <span className="cyber-label" style={{ marginTop: '0.4rem', color: 'var(--text-muted)' }}>BPM</span>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <span className="cyber-label">Environment Simulator</span>
            <div className="sim-controls">
              <button className="sim-btn" style={{ borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan)' }} onClick={() => executeSim('storm')}>⛈ Super-Cell Storm</button>
              <button className="sim-btn" style={{ borderColor: 'var(--accent-amber)', color: 'var(--accent-amber)' }} onClick={() => executeSim('gridlock')}>🚗 Total Gridlock</button>
            </div>
            <div className="sim-controls">
              <button className="sim-btn" style={{ borderColor: 'var(--accent-red)', color: 'var(--accent-red)' }} onClick={() => executeSim('battery_fail')}>🔋 Device Blackout</button>
              <button className="sim-btn" style={{ borderColor: 'var(--accent-red)', color: 'var(--accent-red)', background: 'rgba(239,68,68,0.08)' }} onClick={() => executeSim('spoof_attack')}>
                ⚠ GPS Spoofing
              </button>
              <button className="sim-btn" style={{ borderColor: 'var(--accent-green)', color: 'var(--accent-green)', background: 'rgba(52,211,153,0.08)' }} onClick={() => executeSim('normal')}>
                ✅ Restore Normal
              </button>
            </div>
          </div>
        </div>

        {claimed && (
          <div className={`claim-result ${sysState.claim.status.includes("REJECTED") ? 'rejected' : 'paid'}`}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: sysState.claim.status.includes("REJECTED") ? 'var(--accent-red)' : 'var(--accent-green)' }}>
              {sysState.claim.status.includes("REJECTED") ? <ShieldAlert size={28} /> : <CheckCircle2 size={28} />}
              Zero-Touch-Automation Engaged
            </h2>
            <div style={{ marginTop: '1rem' }}>
              <p><strong>Trigger:</strong> {sysState.claim.reason}</p>
              <p><strong>Verdict:</strong> <span style={{ color: sysState.claim.status.includes("REJECTED") ? 'var(--accent-red)' : 'var(--accent-green)', fontWeight: 700 }}>{sysState.claim.status}</span></p>
              <p><strong>Note:</strong> {sysState.claim.note}</p>
            </div>
            {!sysState.claim.status.includes("REJECTED") && (
              <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
                <span className="cyber-label" style={{ color: 'var(--accent-green)' }}>Payout Delivered</span>
                <h1 style={{ color: 'var(--accent-green)', fontSize: '2.5rem' }}>+ ₹{sysState.claim.payout}</h1>
                <div className="hash" style={{ marginTop: '0.3rem', background: 'rgba(52,211,153,0.08)', padding: '0.4rem 0.8rem', borderRadius: 8, display: 'inline-block' }}>
                  TX: {sysState.claim.tx_hash}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
