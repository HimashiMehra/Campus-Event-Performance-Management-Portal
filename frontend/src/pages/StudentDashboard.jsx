import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Calendar, Music, Bell, User, CheckCircle, Clock, XCircle, QrCode, Trash2 } from 'lucide-react';

const StudentDashboard = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [myRegistrations, setMyRegistrations] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('registrations');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, [user, authLoading]);

  const fetchDashboardData = async () => {
    try {
      const [regRes, appRes, notifRes] = await Promise.all([
        API.get('/attendees/my-registrations'),
        API.get('/performers/my-applications'),
        API.get('/notifications')
      ]);

      if (regRes.data?.data) setMyRegistrations(regRes.data.data);
      if (appRes.data?.data) setMyApplications(appRes.data.data);
      if (notifRes.data?.data) setNotifications(notifRes.data.data);
    } catch (error) {
      console.error('Error fetching student dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRegistration = async (registrationId) => {
    if (!window.confirm('Are you sure you want to cancel this event registration?')) return;
    try {
      await API.delete(`/attendees/${registrationId}`);
      setMyRegistrations(prev => prev.filter(item => item._id !== registrationId));
    } catch (error) {
      alert('Failed to cancel registration.');
    }
  };

  const handleMarkNotifRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (error) {
      console.error(error);
    }
  };

  const handleClearNotifications = async () => {
    try {
      await API.delete('/notifications');
      setNotifications([]);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
        <p>Loading your portal data...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px 80px 20px' }}>
      
      {/* Student Profile Header */}
      <div className="glass-panel" style={{ padding: '28px', marginBottom: '30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <User size={28} color="white" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{user?.name}</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {user?.email} • {user?.course || 'Student'} ({user?.yearOrSemester || 'Enrolled'})
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/" className="btn btn-primary btn-sm">
            Browse More Events
          </Link>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
        <button 
          onClick={() => setActiveTab('registrations')}
          className={`btn btn-sm ${activeTab === 'registrations' ? 'btn-primary' : 'btn-outline'}`}
          style={{ gap: '6px' }}
        >
          <Calendar size={16} />
          My Event Registrations ({myRegistrations.length})
        </button>

        <button 
          onClick={() => setActiveTab('performers')}
          className={`btn btn-sm ${activeTab === 'performers' ? 'btn-secondary' : 'btn-outline'}`}
          style={{ gap: '6px' }}
        >
          <Music size={16} />
          Performer Applications ({myApplications.length})
        </button>

        <button 
          onClick={() => setActiveTab('notifs')}
          className={`btn btn-sm ${activeTab === 'notifs' ? 'btn-primary' : 'btn-outline'}`}
          style={{ gap: '6px' }}
        >
          <Bell size={16} />
          Notifications ({notifications.filter(n => !n.isRead).length})
        </button>
      </div>

      {/* TAB 1: Event Registrations */}
      {activeTab === 'registrations' && (
        <div>
          {myRegistrations.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)' }}>You haven't registered for any upcoming events yet.</p>
              <Link to="/" className="btn btn-outline" style={{ marginTop: '16px' }}>Explore Events</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
              {myRegistrations.map((reg) => (
                <div key={reg._id} className="glass-panel" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <span className="badge badge-success">Registered</span>
                    <button onClick={() => handleCancelRegistration(reg._id)} className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }} title="Cancel Registration">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>
                    {reg.event?.title || 'Campus Event'}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Venue: {reg.event?.venue}
                  </p>
                  <div style={{
                    padding: '10px',
                    background: 'rgba(15, 23, 42, 0.8)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '0.75rem',
                    color: 'var(--accent)'
                  }}>
                    <QrCode size={18} />
                    <span>Ticket Code: <strong>{reg.qrCodeData || reg._id}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Performer Applications */}
      {activeTab === 'performers' && (
        <div>
          {myApplications.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)' }}>No performer applications submitted.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {myApplications.map((app) => (
                <div key={app._id} className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{app.performanceTitle || app.performanceType}</h4>
                      <span className={`badge ${
                        app.status === 'approved' ? 'badge-success' : app.status === 'rejected' ? 'badge-danger' : 'badge-warning'
                      }`}>
                        {app.status === 'approved' && <CheckCircle size={12} />}
                        {app.status === 'rejected' && <XCircle size={12} />}
                        {app.status === 'pending' && <Clock size={12} />}
                        {app.status}
                      </span>
                      <span className="badge badge-conference">
                        {app.isGroup ? `Group (${app.groupMembers?.length || 0})` : 'Solo'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Event: <strong>{app.event?.title}</strong> • Category: {app.performanceCategory || app.performanceType} ({app.durationMinutes} mins)
                    </p>
                    {app.isGroup && app.groupMembers?.length > 0 && (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Team: {app.groupMembers.map((m) => m.name).join(', ')}
                      </p>
                    )}
                    {app.technicalRequirements && (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                        Reqs: {app.technicalRequirements}
                      </p>
                    )}
                    {app.status === 'approved' && (app.assignedSlotTime || app.assignedSlotNumber) && (
                      <div style={{ marginTop: '8px', padding: '8px 12px', borderRadius: 'var(--radius-sm)', background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', fontSize: '0.82rem', display: 'inline-block' }}>
                        Assigned Stage Slot: <strong>{app.assignedSlotNumber ? `Slot #${app.assignedSlotNumber}` : 'Confirmed'}</strong>
                        {app.assignedSlotTime ? ` • ${app.assignedSlotTime}` : ''}
                      </div>
                    )}
                    {app.status === 'rejected' && app.rejectionReason && (
                      <div style={{ marginTop: '8px', padding: '8px 12px', borderRadius: 'var(--radius-sm)', background: 'rgba(239, 68, 68, 0.14)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#fca5a5', fontSize: '0.82rem' }}>
                        Rejection Reason: {app.rejectionReason}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Notifications */}
      {activeTab === 'notifs' && (
        <div>
          {notifications.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)' }}>No notifications right now.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={handleClearNotifications} className="btn btn-outline btn-sm">
                  Clear All
                </button>
              </div>
              {notifications.map((n) => (
                <div key={n._id} className="glass-panel" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: n.isRead ? 'rgba(18, 24, 40, 0.5)' : 'rgba(99, 102, 241, 0.1)' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{n.title}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>{n.message}</p>
                  </div>
                  {!n.isRead && (
                    <button onClick={() => handleMarkNotifRead(n._id)} className="btn btn-outline btn-sm">
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default StudentDashboard;
