import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Plus, Trash2, CheckCircle, XCircle, Calendar, Music, Users, Clock, ShieldCheck, BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import DateTimePicker from '../components/DateTimePicker';

const CHART_COLORS = ['#6366f1', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#a855f7'];

const AdminDashboard = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [performerApps, setPerformerApps] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('events');

  // Approve Slot & Reject Reason Modals
  const [slotModalApp, setSlotModalApp] = useState(null);
  const [slotForm, setSlotForm] = useState({ assignedSlotNumber: 1, assignedSlotTime: '06:00 PM - 06:15 PM' });
  const [rejectModalApp, setRejectModalApp] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  // Attendees Modal State
  const [showAttendeesModal, setShowAttendeesModal] = useState(false);
  const [selectedEventAttendees, setSelectedEventAttendees] = useState({ eventTitle: '', list: [] });

  // New Event Modal State
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: '',
    type: 'conference',
    description: '',
    venue: '',
    startTime: '',
    endTime: '',
    imageUrl: '',
    speakerName: '',
    speakerBio: '',
    seatCapacity: 300,
    totalPerformanceWindowMinutes: 180
  });

  // New Session Modal State
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [selectedEventForSession, setSelectedEventForSession] = useState(null);
  const [sessionForm, setSessionForm] = useState({
    title: '',
    speakerOrPerformerName: '',
    startTime: '',
    endTime: '',
    location: '',
    description: ''
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchAdminData();
  }, [user, authLoading]);

  const fetchAdminData = async () => {
    try {
      const [eventsRes, appsRes, analyticsRes] = await Promise.all([
        API.get('/events'),
        API.get('/performers'),
        API.get('/events/analytics/summary')
      ]);

      if (eventsRes.data?.data) setEvents(eventsRes.data.data);
      if (appsRes.data?.data) setPerformerApps(appsRes.data.data);
      if (analyticsRes.data?.data) setAnalytics(analyticsRes.data.data);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/events', eventForm);
      alert('Event created successfully!');
      setShowEventModal(false);
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating event');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await API.delete(`/events/${id}`);
      setEvents(prev => prev.filter(e => e._id !== id));
    } catch (error) {
      alert('Failed to delete event');
    }
  };

  const openApproveModal = (app) => {
    const eventApprovedCount = performerApps.filter(
      (a) => String(a.event?._id || a.event) === String(app.event?._id || app.event) && a.status === 'approved'
    ).length;
    setSlotForm({
      assignedSlotNumber: eventApprovedCount + 1,
      assignedSlotTime: '06:00 PM - 06:15 PM'
    });
    setSlotModalApp(app);
  };

  const handleConfirmApprove = async (e) => {
    e.preventDefault();
    if (!slotModalApp) return;
    try {
      const res = await API.patch(`/performers/${slotModalApp._id}/status`, {
        status: 'approved',
        assignedSlotNumber: Number(slotForm.assignedSlotNumber),
        assignedSlotTime: slotForm.assignedSlotTime
      });
      const updated = res.data?.data;
      setPerformerApps((prev) => prev.map((a) => (a._id === slotModalApp._id ? { ...a, ...updated, status: 'approved' } : a)));
      setSlotModalApp(null);
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to approve application');
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModalApp) return;
    try {
      const res = await API.patch(`/performers/${rejectModalApp._id}/status`, {
        status: 'rejected',
        rejectionReason: rejectReason.trim() || 'Performance criteria or stage slot window full'
      });
      const updated = res.data?.data;
      setPerformerApps((prev) => prev.map((a) => (a._id === rejectModalApp._id ? { ...a, ...updated, status: 'rejected' } : a)));
      setRejectModalApp(null);
      setRejectReason('');
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to reject application');
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    if (!selectedEventForSession) return;
    try {
      await API.post('/sessions', {
        eventId: selectedEventForSession._id,
        title: sessionForm.title,
        speakerName: sessionForm.speakerOrPerformerName || 'Speaker',
        startTime: sessionForm.startTime || '10:00 AM',
        endTime: sessionForm.endTime || '11:00 AM',
        location: sessionForm.location,
        description: sessionForm.description
      });
      alert('Session schedule created successfully!');
      setShowSessionModal(false);
      setSessionForm({ title: '', speakerOrPerformerName: '', startTime: '', endTime: '', location: '', description: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding session');
    }
  };

  const handleViewAttendees = async (evt) => {
    try {
      const res = await API.get(`/events/${evt._id}/attendees`);
      setSelectedEventAttendees({
        eventTitle: evt.title,
        list: res.data?.data || []
      });
      setShowAttendeesModal(true);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to load attendees');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px 80px 20px' }}>
      
      {/* Admin Banner */}
      <div className="glass-panel" style={{ padding: '28px', marginBottom: '30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', borderLeft: '4px solid #f472b6' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #ec4899 0%, #a855f7 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <ShieldCheck size={28} color="white" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Campus Organizer Portal</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Logged in as Administrator: <strong>{user?.name}</strong> ({user?.email})
            </p>
          </div>
        </div>

        <button onClick={() => setShowEventModal(true)} className="btn btn-primary">
          <Plus size={18} /> Create New Event
        </button>
      </div>

      {/* Admin Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setActiveTab('events')}
          className={`btn btn-sm ${activeTab === 'events' ? 'btn-primary' : 'btn-outline'}`}
          style={{ gap: '6px' }}
        >
          <Calendar size={16} />
          Manage Events ({events.length})
        </button>

        <button 
          onClick={() => setActiveTab('performers')}
          className={`btn btn-sm ${activeTab === 'performers' ? 'btn-secondary' : 'btn-outline'}`}
          style={{ gap: '6px' }}
        >
          <Music size={16} />
          Performer Applications & Slots ({performerApps.length})
        </button>

        <button 
          onClick={() => setActiveTab('analytics')}
          className={`btn btn-sm ${activeTab === 'analytics' ? 'btn-primary' : 'btn-outline'}`}
          style={{ gap: '6px' }}
        >
          <BarChart3 size={16} />
          Analytics Dashboard
        </button>
      </div>

      {/* TAB 1: EVENTS */}
      {activeTab === 'events' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {events.map((evt) => (
            <div key={evt._id} className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ flex: 1, minWidth: '280px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                  <span className={`badge ${evt.type === 'cultural' ? 'badge-cultural' : 'badge-conference'}`}>
                    {evt.type}
                  </span>
                  <span className={`badge ${evt.status === 'live' ? 'badge-success' : evt.status === 'past' ? 'badge-danger' : 'badge-warning'}`}>
                    {evt.status === 'live' ? 'LIVE NOW' : (evt.status || 'upcoming')}
                  </span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{evt.title}</h3>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Venue: {evt.venue} • Date: {new Date(evt.startTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => handleViewAttendees(evt)}
                  className="btn btn-outline btn-sm"
                  style={{ gap: '4px' }}
                >
                  <Users size={14} /> Attendees ({evt.registeredCount || 0})
                </button>
                <button 
                  onClick={() => {
                    setSelectedEventForSession(evt);
                    setSessionForm({ title: '', speakerOrPerformerName: '', startTime: '10:00 AM', endTime: '11:00 AM', location: '', description: '' });
                    setShowSessionModal(true);
                  }}
                  className="btn btn-outline btn-sm"
                  style={{ gap: '4px' }}
                >
                  <Clock size={14} /> Add Agenda Session
                </button>
                <button onClick={() => handleDeleteEvent(evt._id)} className="btn btn-danger btn-sm" title="Delete Event">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: PERFORMER APPLICATIONS & TIME-SLOT TRACKER */}
      {activeTab === 'performers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Time-Slot Tracker Summary */}
          {analytics?.timeSlotSummary?.length > 0 && (
            <div className="glass-panel" style={{ padding: '22px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} color="var(--accent)" />
                Cultural Event Stage Time-Slot Tracker
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                {analytics.timeSlotSummary.map((slot) => {
                  const pct = Math.min(100, Math.round((slot.allocatedMinutes / (slot.totalWindowMinutes || 1)) * 100));
                  return (
                    <div key={slot.eventId} style={{ padding: '14px', borderRadius: 'var(--radius-sm)', background: 'rgba(15, 23, 42, 0.65)', border: '1px solid var(--border-glass)' }}>
                      <p style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '6px' }}>{slot.title}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                        <span>Allocated: <strong style={{ color: '#34d399' }}>{slot.allocatedMinutes} mins</strong> / {slot.totalWindowMinutes} mins</span>
                        <span>Remaining: <strong>{slot.remainingMinutes} mins</strong></span>
                      </div>
                      <div style={{ height: '8px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: pct > 85 ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #06b6d4, #6366f1)' }} />
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '6px' }}>
                        {slot.approvedCount} approved slot(s) • {pct}% window used
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {performerApps.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)' }}>No performer applications received yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {performerApps.map((app) => (
                <div key={app._id} className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{app.performanceTitle || app.performanceType}</h4>
                      <span className="badge badge-conference">
                        {app.isGroup ? `Group (${app.groupMembers?.length || 0})` : 'Solo'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Applicant: <strong>{app.applicant?.name || app.applicantName}</strong> ({app.applicant?.email || app.applicantEmail}) • Category: {app.performanceCategory || app.performanceType} ({app.durationMinutes} mins)
                    </p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--accent)', marginTop: '4px' }}>
                      Event: {app.event?.title}
                    </p>
                    {app.status === 'approved' && (app.assignedSlotTime || app.assignedSlotNumber) && (
                      <p style={{ fontSize: '0.8rem', color: '#34d399', marginTop: '4px' }}>
                        Assigned: {app.assignedSlotNumber ? `Slot #${app.assignedSlotNumber}` : 'Slot Confirmed'}{app.assignedSlotTime ? ` (${app.assignedSlotTime})` : ''}
                      </p>
                    )}
                    {app.status === 'rejected' && app.rejectionReason && (
                      <p style={{ fontSize: '0.8rem', color: '#fca5a5', marginTop: '4px' }}>
                        Reason: {app.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className={`badge ${
                      app.status === 'approved' ? 'badge-success' : app.status === 'rejected' ? 'badge-danger' : 'badge-warning'
                    }`}>
                      {app.status}
                    </span>

                    {app.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => openApproveModal(app)} className="btn btn-primary btn-sm" style={{ padding: '6px 12px' }}>
                          <CheckCircle size={14} /> Approve & Assign Slot
                        </button>
                        <button onClick={() => { setRejectModalApp(app); setRejectReason(''); }} className="btn btn-danger btn-sm" style={{ padding: '6px 12px' }}>
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ANALYTICS DASHBOARD (RECHARTS) */}
      {activeTab === 'analytics' && analytics && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* KPI Summary Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div className="glass-panel" style={{ padding: '20px' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Events</p>
              <h3 style={{ fontSize: '2rem', fontWeight: 800, color: '#a5b4fc' }}>{analytics.totals.events}</h3>
            </div>
            <div className="glass-panel" style={{ padding: '20px' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Registrations</p>
              <h3 style={{ fontSize: '2rem', fontWeight: 800, color: '#38bdf8' }}>{analytics.totals.registrations}</h3>
            </div>
            <div className="glass-panel" style={{ padding: '20px' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Approved Performers</p>
              <h3 style={{ fontSize: '2rem', fontWeight: 800, color: '#34d399' }}>{analytics.totals.approvedPerformers}</h3>
            </div>
            <div className="glass-panel" style={{ padding: '20px' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pending Reviews</p>
              <h3 style={{ fontSize: '2rem', fontWeight: 800, color: '#fbbf24' }}>{analytics.totals.pendingReviews}</h3>
            </div>
          </div>

          {/* Registrations Per Event BarChart */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px' }}>Registrations per Event</h3>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer>
                <BarChart data={analytics.registrationsPerEvent}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="title" stroke="#9ca3af" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#9ca3af" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#f3f4f6' }}
                  />
                  <Bar dataKey="registrations" name="Registered Attendees" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Performance Breakdown & Approval Stats PieCharts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>Performance-Type Breakdown</h3>
              {analytics.performanceTypeBreakdown.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No applications yet.</p>
              ) : (
                <div style={{ width: '100%', height: '260px' }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={analytics.performanceTypeBreakdown}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={85}
                        label
                      >
                        {analytics.performanceTypeBreakdown.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#f3f4f6' }} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>Approval vs Rejection Stats</h3>
              <div style={{ width: '100%', height: '260px' }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Approved', value: analytics.approvalStats.approved },
                        { name: 'Rejected', value: analytics.approvalStats.rejected },
                        { name: 'Pending', value: analytics.approvalStats.pending }
                      ]}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                      label
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#ef4444" />
                      <Cell fill="#f59e0b" />
                    </Pie>
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#f3f4f6' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE EVENT MODAL */}
      {showEventModal && (
        <div className="modal-overlay" onClick={() => setShowEventModal(false)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '20px' }}>Create New Event</h3>
            
            <form onSubmit={handleCreateEvent}>
              <div className="form-group">
                <label className="form-label">Event Title</label>
                <input 
                  type="text"
                  className="form-control"
                  placeholder="e.g. AI Innovation Summit 2026"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Event Type</label>
                  <select 
                    className="form-control"
                    value={eventForm.type}
                    onChange={(e) => setEventForm({ ...eventForm, type: e.target.value })}
                  >
                    <option value="conference">Academic Conference</option>
                    <option value="cultural">Cultural Fest</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Venue</label>
                  <input 
                    type="text"
                    className="form-control"
                    placeholder="Auditorium Block A"
                    required
                    value={eventForm.venue}
                    onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <DateTimePicker 
                  label="Start Time"
                  value={eventForm.startTime}
                  onChange={(val) => setEventForm({ ...eventForm, startTime: val })}
                  placeholder="Select Start Date & Time"
                  required
                />
                <DateTimePicker 
                  label="End Time"
                  value={eventForm.endTime}
                  onChange={(val) => setEventForm({ ...eventForm, endTime: val })}
                  placeholder="Select End Date & Time"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Banner Image URL (Optional)</label>
                <input 
                  type="text"
                  className="form-control"
                  placeholder="https://... or /images/cultural-fest.jpg"
                  value={eventForm.imageUrl}
                  onChange={(e) => setEventForm({ ...eventForm, imageUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Event Description</label>
                <textarea 
                  className="form-control"
                  rows="3"
                  required
                  placeholder="Comprehensive event details..."
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                ></textarea>
              </div>

              {eventForm.type === 'conference' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Keynote Speaker</label>
                    <input 
                      type="text"
                      className="form-control"
                      placeholder="Dr. Jane Doe"
                      value={eventForm.speakerName}
                      onChange={(e) => setEventForm({ ...eventForm, speakerName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Seat Capacity</label>
                    <input 
                      type="number"
                      className="form-control"
                      value={eventForm.seatCapacity}
                      onChange={(e) => setEventForm({ ...eventForm, seatCapacity: e.target.value })}
                    />
                  </div>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Total Performance Window (Minutes)</label>
                  <input 
                    type="number"
                    className="form-control"
                    value={eventForm.totalPerformanceWindowMinutes}
                    onChange={(e) => setEventForm({ ...eventForm, totalPerformanceWindowMinutes: e.target.value })}
                  />
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowEventModal(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Create Event</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE SESSION MODAL */}
      {showSessionModal && (
        <div className="modal-overlay" onClick={() => setShowSessionModal(false)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' }}>Add Agenda Session Slot</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Event: <strong>{selectedEventForSession?.title}</strong>
            </p>

            <form onSubmit={handleCreateSession}>
              <div className="form-group">
                <label className="form-label">Session / Talk Title</label>
                <input 
                  type="text"
                  className="form-control"
                  placeholder="e.g. AI Panel Discussion"
                  required
                  value={sessionForm.title}
                  onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Speaker / Host Name</label>
                <input 
                  type="text"
                  className="form-control"
                  placeholder="Dr. Smith"
                  required
                  value={sessionForm.speakerOrPerformerName}
                  onChange={(e) => setSessionForm({ ...sessionForm, speakerOrPerformerName: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input 
                    type="text"
                    className="form-control"
                    placeholder="10:00 AM"
                    required
                    value={sessionForm.startTime}
                    onChange={(e) => setSessionForm({ ...sessionForm, startTime: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input 
                    type="text"
                    className="form-control"
                    placeholder="11:30 AM"
                    required
                    value={sessionForm.endTime}
                    onChange={(e) => setSessionForm({ ...sessionForm, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Specific Hall / Location</label>
                <input 
                  type="text"
                  className="form-control"
                  placeholder="Hall A1"
                  value={sessionForm.location}
                  onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Session Summary</label>
                <textarea 
                  className="form-control"
                  rows="2"
                  value={sessionForm.description}
                  onChange={(e) => setSessionForm({ ...sessionForm, description: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowSessionModal(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Add Session Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ATTENDEES MODAL */}
      {showAttendeesModal && (
        <div className="modal-overlay" onClick={() => setShowAttendeesModal(false)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '28px', maxHeight: '80vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '6px' }}>Registered Attendees</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
              Event: <strong>{selectedEventAttendees.eventTitle}</strong> ({selectedEventAttendees.list.length} total)
            </p>
            {selectedEventAttendees.list.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No attendees registered yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {selectedEventAttendees.list.map((att) => (
                  <div key={att._id} style={{ padding: '12px', background: 'rgba(15, 23, 42, 0.6)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <strong style={{ fontSize: '0.95rem' }}>{att.name}</strong>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{att.email}{att.course ? ` • ${att.course}` : ''}</p>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                      {new Date(att.registeredAt || att.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button type="button" onClick={() => setShowAttendeesModal(false)} className="btn btn-outline">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* APPROVE & ASSIGN SLOT MODAL */}
      {slotModalApp && (
        <div className="modal-overlay" onClick={() => setSlotModalApp(null)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '6px' }}>Approve & Assign Stage Slot</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
              Act: <strong>{slotModalApp.performanceTitle || slotModalApp.performanceType}</strong> ({slotModalApp.durationMinutes} mins)
            </p>
            <form onSubmit={handleConfirmApprove}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Slot Number</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    required
                    value={slotForm.assignedSlotNumber}
                    onChange={(e) => setSlotForm({ ...slotForm, assignedSlotNumber: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Assigned Slot Time</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 06:15 PM - 06:30 PM"
                    required
                    value={slotForm.assignedSlotTime}
                    onChange={(e) => setSlotForm({ ...slotForm, assignedSlotTime: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '18px' }}>
                <button type="button" onClick={() => setSlotModalApp(null)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Confirm Approval & Notify</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REJECT WITH REASON MODAL */}
      {rejectModalApp && (
        <div className="modal-overlay" onClick={() => setRejectModalApp(null)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '6px' }}>Reject Performer Application</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
              Applicant: <strong>{rejectModalApp.applicant?.name || rejectModalApp.applicantName}</strong> — an in-app notification & email will be sent with this reason.
            </p>
            <form onSubmit={handleConfirmReject}>
              <div className="form-group">
                <label className="form-label">Rejection Reason</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  placeholder="e.g. Stage time window full for this category..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '18px' }}>
                <button type="button" onClick={() => setRejectModalApp(null)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-danger">Confirm Rejection & Email</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
