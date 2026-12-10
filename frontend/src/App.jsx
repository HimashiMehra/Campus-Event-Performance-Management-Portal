import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Sparkles, MessageSquare } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AIChatWidget from './components/AIChatWidget';

import HomePage from './pages/HomePage';
import EventDetailsPage from './pages/EventDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <AuthProvider>
      <Router>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar onToggleChat={() => setIsChatOpen(!isChatOpen)} />
          
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/events/:id" element={<EventDetailsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/student-dashboard" element={<StudentDashboard />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
            </Routes>
          </main>

          <Footer />

          {/* Floating Ask AI Assistant Button */}
          {!isChatOpen && (
            <button
              onClick={() => setIsChatOpen(true)}
              className="btn btn-primary"
              style={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                borderRadius: 'var(--radius-full)',
                padding: '12px 20px',
                zIndex: 900,
                boxShadow: '0 10px 28px rgba(99, 102, 241, 0.45)'
              }}
            >
              <Sparkles size={16} />
              Ask AI Assistant
              <MessageSquare size={16} />
            </button>
          )}

          {/* AI Chatbot Floating Drawer */}
          <AIChatWidget isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
