import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Zap, Shield, LogIn } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function Register() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(false);
  const [formData, setFormData] = useState({ name: '', vehicle_type: 'Bike', work_mode: 'hyper_local', platform: 'Swiggy' });
  const [loginData, setLoginData] = useState({ name: '' });
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/register`, formData);
      localStorage.setItem('user_id', res.data.user_id);
      navigate('/dashboard');
    } catch (err) { alert('Registration failed. Please try again.'); }
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/login`, loginData);
      localStorage.setItem('user_id', res.data.user_id);
      navigate('/dashboard');
    } catch (err) { 
      if (err.response?.status === 404) {
        alert('User not found. Please register first.');
      } else {
        alert('Login failed. Please try again.'); 
      }
    }
    setLoading(false);
  };

  return (
    <div style={{ width: '100%', margin: '0' }} className="fade-in">
      <div className="glass-panel">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Shield size={48} style={{ color: 'var(--accent-cyan)', marginBottom: '1rem' }} />
          <h2 style={{ background: 'var(--gradient-main)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AI GigShield
          </h2>
          <p style={{ fontSize: '0.85rem' }}>Smart Insurance Protection for Gig Workers</p>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem', marginBottom: '1rem' }}>
            <button 
              onClick={(e) => { e.preventDefault(); setIsLogin(false); }}
              style={{
                background: !isLogin ? 'var(--accent-cyan)' : 'transparent',
                color: !isLogin ? '#0f172a' : '#94a3b8',
                border: '1px solid var(--accent-cyan)',
                padding: '0.5rem 1.5rem',
                borderRadius: '20px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s'
              }}
            >Register</button>
            <button 
              onClick={(e) => { e.preventDefault(); setIsLogin(true); }}
              style={{
                background: isLogin ? 'var(--accent-cyan)' : 'transparent',
                color: isLogin ? '#0f172a' : '#94a3b8',
                border: '1px solid var(--accent-cyan)',
                padding: '0.5rem 1.5rem',
                borderRadius: '20px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s'
              }}
            >Login</button>
          </div>
        </div>

        {isLogin ? (
          <form onSubmit={handleLogin} className="fade-in">
            <div className="form-group">
              <span className="cyber-label">Your Name</span>
              <input required type="text" value={loginData.name} onChange={(e) => setLoginData({...loginData, name: e.target.value})} placeholder="e.g. Rahul Sharma" />
            </div>
            <button type="submit" className="cyber-btn" disabled={loading}>
              <LogIn size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />
              {loading ? 'Authenticating...' : 'Access Neural Link'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="fade-in">
            <div className="form-group">
              <span className="cyber-label">Your Name</span>
              <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Rahul Sharma" />
            </div>
            <div className="form-group">
              <span className="cyber-label">Platform You Work On</span>
              <select value={formData.platform} onChange={(e) => setFormData({...formData, platform: e.target.value})}>
                <option value="Swiggy">🍔 Swiggy — Food Delivery</option>
                <option value="Zomato">🍕 Zomato — Food Delivery</option>
                <option value="Blinkit">⚡ Blinkit — Quick Commerce</option>
                <option value="Zepto">📦 Zepto — Grocery Delivery</option>
                <option value="Dunzo">🛵 Dunzo — Multi-Category</option>
                <option value="BigBasket">🥦 BigBasket — Grocery Delivery</option>
                <option value="Uber">🚗 Uber — Ride Sharing</option>
                <option value="Ola">🛺 Ola — Ride Sharing</option>
                <option value="Rapido">🏍️ Rapido — Bike Taxi</option>
                <option value="Porter">📋 Porter — Logistics</option>
                <option value="Amazon_Flex">📦 Amazon Flex — Package Delivery</option>
                <option value="Other">🔧 Other Platform</option>
              </select>
            </div>
            <div className="form-group">
              <span className="cyber-label">Your Vehicle</span>
              <select value={formData.vehicle_type} onChange={(e) => setFormData({...formData, vehicle_type: e.target.value})}>
                <option value="Bike">🏍️ Motorcycle / Petrol Bike</option>
                <option value="EV">⚡ Electric Scooter / E-Bike</option>
                <option value="Bicycle">🚲 Bicycle</option>
                <option value="Car">🚗 Car / Sedan</option>
                <option value="Auto">🛺 Auto Rickshaw</option>
                <option value="Tempo">🚛 Tempo / Mini Truck</option>
              </select>
            </div>
            <div className="form-group">
              <span className="cyber-label">Work Pattern</span>
              <select value={formData.work_mode} onChange={(e) => setFormData({...formData, work_mode: e.target.value})}>
                <option value="hyper_local">📍 Local Area — Within 5km radius</option>
                <option value="inter_city">🛣️ Long Distance — Cross-city deliveries</option>
                <option value="night_shift">🌙 Night Shift — 8PM to 6AM</option>
                <option value="full_time">⏰ Full-Time — 8+ hours daily</option>
                <option value="part_time">🕐 Part-Time — 4-5 hours daily</option>
                <option value="weekend">📅 Weekends Only</option>
              </select>
            </div>
            <button type="submit" className="cyber-btn" disabled={loading}>
              <Zap size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />
              {loading ? 'Setting up...' : 'Get Protected — Start Now'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
