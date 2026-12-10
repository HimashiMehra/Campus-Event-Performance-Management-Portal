import React from 'react';
import { Sparkles, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="glass-panel" style={{ borderRadius: 0, marginTop: '60px', padding: '30px 0', borderBottom: 0, borderLeft: 0, borderRight: 0 }}>
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} color="#6366f1" />
          <span style={{ fontWeight: 700, fontSize: '1rem' }}>CampusPulse Management Portal</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Streamlining Academic Conferences & Cultural Fest Performances
        </p>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          Built with <Heart size={12} color="#ec4899" fill="#ec4899" /> for Campus Events © 2026
        </p>
      </div>
    </footer>
  );
};

export default Footer;
