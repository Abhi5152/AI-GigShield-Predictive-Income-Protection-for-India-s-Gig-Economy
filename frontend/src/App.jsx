import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Lock, Shield, Map, Bot, Award, TrendingUp, Wallet, Brain, Globe, BarChart3, Gauge, Activity, Hexagon } from 'lucide-react';

import Register from './components/Register';
import CoreDashboard from './components/CoreDashboard';
import RiskHeatmap from './components/RiskHeatmap';
import AICopilot from './components/AICopilot';
import WorkerScore from './components/WorkerScore';
import RiskForecast from './components/RiskForecast';
import Recommendations from './components/Recommendations';
import IncomeStabilizer from './components/IncomeStabilizer';
import { LearningSystem, PlatformIntegration } from './components/AdvancedFeatures';
import LandingPage from './components/LandingPage';

const API_URL = 'http://localhost:8000';

const TABS = [
  { id: 'core', label: 'Command Center', icon: Shield },
  { id: 'recommend', label: 'AI Advisor', icon: TrendingUp },
  { id: 'heatmap', label: 'Risk Heatmap', icon: Map },
  { id: 'copilot', label: 'AI Copilot', icon: Bot },
  { id: 'score', label: 'Worker Score', icon: Award },
  { id: 'forecast', label: 'Risk Forecast', icon: BarChart3 },
  { id: 'stabilizer', label: 'Income Stabilizer', icon: Wallet },
  { id: 'learning', label: 'AI Learning', icon: Brain },
  { id: 'platform', label: 'Platform Sync', icon: Globe },
];

function Dashboard() {
  const navigate = useNavigate();
  const [sysState, setSysState] = useState(null);
  const [userId, setUserId] = useState('');
  const [activeTab, setActiveTab] = useState('core');

  const fetchState = async (uid) => {
    try {
      const res = await axios.get(`${API_URL}/system-state/${uid}`);
      const premRes = await axios.get(`${API_URL}/premium/${uid}`);
      setSysState({ ...res.data, premium_live: premRes.data });
    } catch (e) {
      if (e.response?.status === 404) { localStorage.removeItem('user_id'); navigate('/'); }
    }
  };

  useEffect(() => {
    const uid = localStorage.getItem('user_id');
    if (!uid) { navigate('/'); return; }
    setUserId(uid);
    fetchState(uid);
    const coreLoop = setInterval(async () => {
      try {
        await axios.get(`${API_URL}/trigger-engine/${uid}`);
        fetchState(uid);
      } catch {}
    }, 3000);
    return () => clearInterval(coreLoop);
  }, []);

  const renderTab = () => {
    switch (activeTab) {
      case 'core': return <CoreDashboard sysState={sysState} userId={userId} fetchState={fetchState} />;
      case 'recommend': return <Recommendations userId={userId} />;
      case 'heatmap': return <RiskHeatmap userId={userId} />;
      case 'copilot': return <AICopilot userId={userId} />;
      case 'score': return <WorkerScore userId={userId} />;
      case 'forecast': return <RiskForecast userId={userId} />;
      case 'stabilizer': return <IncomeStabilizer userId={userId} />;
      case 'learning': return <LearningSystem />;
      case 'platform': return <PlatformIntegration userId={userId} />;
      default: return <CoreDashboard sysState={sysState} userId={userId} fetchState={fetchState} />;
    }
  };

  if (!sysState) return (
    <div className="loading-screen">
      <div className="loading-spinner" />
      <h2 style={{ background: 'var(--gradient-main)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        SYNCHRONIZING NEURAL LINK...
      </h2>
    </div>
  );

  return (
    <div>
      <nav className="tab-nav">
        {TABS.map(tab => (
          <button key={tab.id} className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}>
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </nav>
      {renderTab()}
    </div>
  );
}

function DashboardLayout({ children }) {
  return (
    <div className="app-container">
      <header className="navbar">
        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <div style={{ 
            position: 'relative', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            width: '46px', 
            height: '46px', 
            background: 'linear-gradient(135deg, rgba(56,189,248,0.2) 0%, rgba(15,23,42,0.9) 100%)', 
            border: '1px solid rgba(56,189,248,0.5)', 
            borderRadius: '12px', 
            boxShadow: '0 0 20px rgba(56,189,248,0.3), inset 0 0 10px rgba(56,189,248,0.2)', 
            overflow: 'hidden' 
          }}>
            <div style={{ position: 'absolute', width: '200%', height: '100%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)', transform: 'rotate(45deg)', animation: 'pulse 3s infinite' }}></div>
            <div style={{ position: 'absolute', width: '100%', height: '2px', background: 'var(--accent-cyan)', top: 0, opacity: 0.6, boxShadow: '0 2px 10px var(--accent-cyan)' }}></div>
            
            <Hexagon size={38} strokeWidth={1} style={{ color: 'rgba(56,189,248,0.3)', position: 'absolute', filter: 'blur(1px)' }} />
            <Shield size={26} strokeWidth={2.5} style={{ color: 'var(--accent-cyan)', position: 'absolute', filter: 'drop-shadow(0px 0px 4px var(--accent-cyan))' }} />
            <Activity size={12} strokeWidth={3} style={{ color: '#fff', position: 'absolute', marginTop: '2px', filter: 'drop-shadow(0px 0px 2px #fff)' }} />
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span style={{ 
              fontWeight: 900, 
              letterSpacing: '1.5px', 
              fontSize: '1.45rem',
              lineHeight: '1.1',
              background: 'linear-gradient(90deg, #ffffff 0%, var(--accent-cyan) 80%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontFamily: 'JetBrains Mono, monospace'
            }}>
              AI_GIGSHIELD
            </span>
            <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '4px', color: 'var(--text-muted)' }}>
              DEFENSE MATRIX
            </span>
          </div>
        </div>
        <span className="version-badge">AI DECISION INTELLIGENCE</span>
      </header>
      {children}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardLayout><Dashboard /></DashboardLayout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
