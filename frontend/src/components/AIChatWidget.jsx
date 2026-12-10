import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Sparkles, User as UserIcon } from 'lucide-react';
import API from '../services/api';

const AIChatWidget = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hello! I am your Campus Event AI Assistant 🤖. Ask me anything about upcoming tech conferences, cultural fests, schedules, or how to register!'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await API.post('/chat', { message: userText });
      const replyText = res.data.reply || "I couldn't process your request. Please try asking differently.";
      setMessages((prev) => [...prev, { sender: 'bot', text: replyText }]);
    } catch (error) {
      console.error('Chat AI Error:', error);
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Sorry, I had trouble connecting to the event server. Make sure the backend server is running.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ justifyContent: 'flex-end', padding: '20px' }}>
      <div 
        className="glass-panel modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ 
          maxWidth: '420px', 
          height: '600px', 
          display: 'flex', 
          flexDirection: 'column',
          boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
          border: '1px solid rgba(6, 182, 212, 0.3)'
        }}
      >
        {/* Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-glass)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(6, 182, 212, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              background: '#06b6d4',
              padding: '6px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Bot size={18} color="white" />
            </div>
            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Campus AI Assistant</h4>
              <p style={{ fontSize: '0.75rem', color: '#22d3ee' }}>Powered by CampusPulse API</p>
            </div>
          </div>

          <button onClick={onClose} className="btn btn-outline btn-sm" style={{ padding: '4px 8px', borderRadius: '50%' }}>
            <X size={16} />
          </button>
        </div>

        {/* Message Container */}
        <div style={{
          flex: 1,
          padding: '16px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {messages.map((msg, index) => (
            <div 
              key={index}
              style={{
                display: 'flex',
                gap: '10px',
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%'
              }}
            >
              {msg.sender === 'bot' && (
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'rgba(6, 182, 212, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Bot size={14} color="#22d3ee" />
                </div>
              )}

              <div style={{
                padding: '10px 14px',
                borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                background: msg.sender === 'user' ? 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)' : 'rgba(30, 41, 59, 0.9)',
                border: msg.sender === 'bot' ? '1px solid var(--border-glass)' : 'none',
                color: 'white',
                fontSize: '0.88rem',
                lineHeight: '1.4',
                whiteSpace: 'pre-line'
              }}>
                {msg.text}
              </div>

              {msg.sender === 'user' && (
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <UserIcon size={14} color="#a5b4fc" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <Sparkles size={14} className="animate-spin" color="#22d3ee" />
              Assistant is thinking...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Footer */}
        <form onSubmit={handleSend} style={{
          padding: '12px',
          borderTop: '1px solid var(--border-glass)',
          display: 'flex',
          gap: '8px',
          background: 'rgba(15, 23, 42, 0.8)'
        }}>
          <input 
            type="text"
            className="form-control"
            placeholder="Ask about events, schedules, or performers..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{ borderRadius: 'var(--radius-full)', padding: '10px 16px' }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ borderRadius: '50%', width: '42px', height: '42px', padding: 0 }}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIChatWidget;
