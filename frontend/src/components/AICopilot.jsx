import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Sparkles } from 'lucide-react';

const API_URL = 'http://localhost:8000';

const QUICK_QUESTIONS = [
  "Should I work now?",
  "Why is my premium high?",
  "What's my score?",
  "Best area to go?",
  "How are my earnings?",
  "Help"
];

export default function AICopilot({ userId }) {
  const [messages, setMessages] = useState([
    { role: 'bot', text: "🤖 Hi! I'm your AI Copilot. Ask me anything about your work conditions, premium, risk, or earnings. Try: 'Should I work now?'" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setInput('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/copilot/chat`, { user_id: userId, message: msg });
      setMessages(prev => [...prev, { role: 'bot', text: res.data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: 'bot', text: "⚠️ Connection error. Please try again." }]);
    }
    setLoading(false);
  };

  return (
    <div className="fade-in">
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.2rem 1.5rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <Sparkles size={20} style={{ color: 'var(--accent-violet)' }} />
          <h3 style={{ margin: 0 }}>AI Copilot Assistant</h3>
          <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--accent-green)', fontWeight: 600 }}>● ONLINE</span>
        </div>
        <div className="chat-container" style={{ border: 'none', borderRadius: 0 }}>
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role}`}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  {m.role === 'bot' && <Bot size={16} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cyan)' }} />}
                  <span>{m.text}</span>
                  {m.role === 'user' && <User size={16} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-violet)' }} />}
                </div>
              </div>
            ))}
            {loading && <div className="chat-msg bot"><Bot size={16} style={{ color: 'var(--accent-cyan)' }} /> Thinking...</div>}
            <div ref={endRef} />
          </div>
          <div className="quick-actions">
            {QUICK_QUESTIONS.map((q, i) => (
              <button key={i} className="quick-action-btn" onClick={() => sendMessage(q)}>{q}</button>
            ))}
          </div>
          <div className="chat-input-row">
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask your AI copilot..."
              onKeyDown={e => e.key === 'Enter' && sendMessage()} />
            <button className="chat-send-btn" onClick={() => sendMessage()} disabled={loading}>
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
