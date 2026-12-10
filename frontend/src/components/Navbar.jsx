import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Sparkles, Calendar, User, LogOut, Bot, ShieldCheck } from 'lucide-react';

const Navbar = ({ onToggleChat }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, sticky: 'top', zIndex: 100, padding: '16px 0' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
            padding: '8px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(99, 102, 241, 0.4)'
          }}>
            <Sparkles size={22} color="white" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', lineHeight: 1.1 }}>
              Campus<span className="gradient-text">Pulse</span>
            </h2>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>Event & Performance Portal</p>
          </div>
        </Link>

        {/* Navigation Items */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)' }}>
            <Calendar size={18} />
            Events
          </Link>

          {user && user.role === 'student' && (
            <Link to="/student-dashboard" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)' }}>
              <User size={18} />
              My Portal
            </Link>
          )}

          {user && user.role === 'admin' && (
            <Link to="/admin-dashboard" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem', fontWeight: 600, color: '#f472b6' }}>
              <ShieldCheck size={18} />
              Admin Panel
            </Link>
          )}

          {/* AI Assistant Button */}
          <button 
            onClick={onToggleChat}
            className="btn btn-outline btn-sm"
            style={{ borderRadius: 'var(--radius-full)', gap: '6px', borderColor: 'rgba(6, 182, 212, 0.4)', color: '#22d3ee' }}
          >
            <Bot size={16} />
            AI Assistant
          </button>

          {/* Auth Button */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Hi, <strong style={{ color: 'var(--text-main)' }}>{user.name}</strong> ({user.role})
              </span>
              <button onClick={handleLogout} className="btn btn-danger btn-sm" title="Log Out">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link to="/login" className="btn btn-outline btn-sm">Log In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}

        </div>

      </div>
    </nav>
  );
};

export default Navbar;
