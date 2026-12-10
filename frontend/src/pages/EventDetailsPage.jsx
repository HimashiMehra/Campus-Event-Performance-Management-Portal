import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Calendar, MapPin, Users, Award, Music, CheckCircle, Clock, Send, ChevronLeft, Mic, Plus, Trash2 } from 'lucide-react';

const EventDetailsPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [event, setEvent] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [regStatus, setRegStatus] = useState(null);
  const [msg, setMsg] = useState(null);

  // Performer Application Form Modal State
  const [showPerformerModal, setShowPerformerModal] = useState(false);
  const [performerForm, setPerformerForm] = useState({
    performanceTitle: '',
    performanceCategory: 'Music Solo',
    isGroup: false,
    groupMembers: [{ name: '', course: '', year: '' }],
    durationMinutes: 15,
    technicalRequirements: ''
  });
  const [submittingPerformer, setSubmittingPerformer] = useState(false);

  useEffect(() => {
    fetchEventDetails();
    fetchEventSessions();
  }, [id]);

  useEffect(() => {
    if (searchParams.get('perform') === 'true' && event?.type === 'cultural') {
      setShowPerformerModal(true);
    }
  }, [searchParams, event]);

  const fetchEventDetails = async () => {
    try {
      const res = await API.get(`/events/${id}`);
      if (res.data && res.data.data) {
        setEvent(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch event details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventSessions = async () => {
    try {
      const res = await API.get(`/sessions?event=${id}`);
      if (res.data && res.data.data) {
        setSessions(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
    }
  };

  const handleRegister = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setRegistering(true);
    setMsg(null);
    try {
      const res = await API.post(`/events/${id}/attendees`);
      setRegStatus('success');
      setMsg(res.data.message || 'Successfully registered for event!');
    } catch (error) {
      setRegStatus('error');
      setMsg(error.response?.data?.message || 'Failed to register for event');
    } finally {
      setRegistering(false);
    }
  };

  const handlePerformerSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmittingPerformer(true);
    try {
      const cleanedMembers = performerForm.isGroup
        ? performerForm.groupMembers.filter((m) => m.name.trim())
        : [];
      await API.post('/performers', {
        eventId: id,
        performanceTitle: performerForm.performanceTitle,
        performanceCategory: performerForm.performanceCategory,
        isGroup: performerForm.isGroup,
        groupMembers: cleanedMembers,
        durationMinutes: Number(performerForm.durationMinutes),
        technicalRequirements: performerForm.technicalRequirements
      });
      alert('Your performer application has been submitted successfully! Check your dashboard for review updates.');
      setShowPerformerModal(false);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmittingPerformer(false);
    }
  };

  const handleAddGroupMember = () => {
    setPerformerForm((prev) => ({
      ...prev,
      groupMembers: [...prev.groupMembers, { name: '', course: '', year: '' }]
    }));
  };

  const handleRemoveGroupMember = (index) => {
    setPerformerForm((prev) => ({
      ...prev,
      groupMembers: prev.groupMembers.filter((_, i) => i !== index)
    }));
  };

  const handleGroupMemberChange = (index, field, value) => {
    setPerformerForm((prev) => ({
      ...prev,
      groupMembers: prev.groupMembers.map((m, i) => (i === index ? { ...m, [field]: value } : m))
    }));
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
        <p>Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
        <h2>Event Not Found</h2>
        <Link to="/" className="btn btn-outline" style={{ marginTop: '20px' }}>Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px 80px 20px' }}>
      
      {/* Back Button */}
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>
        <ChevronLeft size={16} /> Back to all events
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        
        {/* Main Event Content */}
        <div>
          
          {/* Header Card */}
          <div className="glass-panel" style={{ overflow: 'hidden', marginBottom: '30px' }}>
            {event.imageUrl && (
              <div style={{ height: '260px', width: '100%', overflow: 'hidden' }}>
                <img
                  src={event.imageUrl}
                  alt={event.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }}
                />
              </div>
            )}
            <div style={{ padding: '32px' }}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', alignItems: 'center' }}>
              <span className={`badge ${event.type === 'cultural' ? 'badge-cultural' : 'badge-conference'}`}>
                {event.type === 'cultural' ? <Music size={12} /> : <Award size={12} />}
                {event.type}
              </span>
              <span className={`badge ${event.status === 'live' ? 'badge-success' : event.status === 'past' ? 'badge-danger' : 'badge-warning'}`}>
                <Clock size={12} />
                {event.status === 'live' ? 'LIVE NOW' : (event.status || 'upcoming')}
              </span>
            </div>

            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '16px' }}>{event.title}</h1>
            
            <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '24px' }}>
              {event.description}
            </p>

            {/* Key Speaker or Performance Window Info */}
            {event.type === 'conference' && event.speakerName && (
              <div style={{ padding: '16px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(99, 102, 241, 0.2)', marginBottom: '20px' }}>
                <h4 style={{ color: '#a5b4fc', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>Keynote Speaker: {event.speakerName}</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{event.speakerBio}</p>
              </div>
            )}

            {event.type === 'cultural' && (
              <div style={{ padding: '16px', background: 'rgba(236, 72, 153, 0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(236, 72, 153, 0.2)', marginBottom: '20px' }}>
                <h4 style={{ color: '#f472b6', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>Performance Showcase Open</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Total Performance Window: {event.totalPerformanceWindowMinutes || 180} minutes. Open for music, dance, and theatrical solo/group entries!
                </p>
              </div>
            )}

            </div>
          </div>

          {/* Sessions & Agenda Timeline */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={20} color="var(--primary)" />
              Event Agenda & Sessions
            </h3>

            {sessions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No session slots posted yet for this event.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {sessions.map((sess) => (
                  <div key={sess._id} style={{
                    padding: '16px',
                    background: 'rgba(15, 23, 42, 0.5)',
                    borderLeft: '4px solid var(--primary)',
                    borderRadius: '0 var(--radius-sm) var(--radius-sm) 0'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{sess.title}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>
                        {sess.startTime && sess.endTime ? `${sess.startTime} - ${sess.endTime}` : ''}{sess.location ? ` • ${sess.location}` : ''}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      By: <strong style={{ color: 'var(--text-main)' }}>{sess.speakerName || sess.speakerOrPerformerName}</strong>
                      {sess.speakerDesignation ? ` (${sess.speakerDesignation})` : ''}
                    </p>
                    {(sess.description || sess.speakerBio) && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{sess.description || sess.speakerBio}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Sidebar Actions */}
        <div>
          
          <div className="glass-panel" style={{ padding: '24px', position: 'sticky', top: '90px' }}>
            
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px' }}>Event Overview</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <Calendar size={18} color="var(--primary)" />
                <div>
                  <strong style={{ color: 'var(--text-main)', display: 'block' }}>Date & Time</strong>
                  {new Date(event.startTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <MapPin size={18} color="var(--secondary)" />
                <div>
                  <strong style={{ color: 'var(--text-main)', display: 'block' }}>Venue</strong>
                  {event.venue}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <Users size={18} color="var(--accent)" />
                <div>
                  <strong style={{ color: 'var(--text-main)', display: 'block' }}>Seat Capacity</strong>
                  {event.registeredCount || 0} / {event.seatCapacity || 100} Registered
                </div>
              </div>
            </div>

            {/* Register Button */}
            <button 
              onClick={handleRegister}
              disabled={registering}
              className="btn btn-primary"
              style={{ width: '100%', marginBottom: '12px' }}
            >
              <CheckCircle size={18} />
              {registering ? 'Registering...' : 'Register Attendance'}
            </button>

            {/* Cultural Performer Button */}
            {event.type === 'cultural' && (
              <button 
                onClick={() => setShowPerformerModal(true)}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                <Mic size={18} />
                Apply as Performer
              </button>
            )}

            {/* Message alert */}
            {msg && (
              <div style={{
                marginTop: '16px',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                background: regStatus === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: regStatus === 'success' ? '#34d399' : '#f87171',
                border: `1px solid ${regStatus === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
              }}>
                {msg}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Performer Modal */}
      {showPerformerModal && (
        <div className="modal-overlay" onClick={() => setShowPerformerModal(false)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' }}>Apply as Performer</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Submit your talent registration for <strong>{event.title}</strong>.
            </p>

            <form onSubmit={handlePerformerSubmit}>
              <div className="form-group">
                <label className="form-label">Performance Title / Act Name</label>
                <input 
                  type="text"
                  className="form-control"
                  placeholder="e.g. Acoustic Guitar Solo, Western Dance Crew"
                  required
                  value={performerForm.performanceTitle}
                  onChange={(e) => setPerformerForm({ ...performerForm, performanceTitle: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select 
                  className="form-control"
                  value={performerForm.performanceCategory}
                  onChange={(e) => setPerformerForm({ ...performerForm, performanceCategory: e.target.value })}
                >
                  <option value="Music Solo">Music Solo</option>
                  <option value="Music Group/Band">Music Group / Band</option>
                  <option value="Dance Solo">Dance Solo</option>
                  <option value="Dance Group">Dance Group</option>
                  <option value="Drama/Skit">Drama / Skit</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Performance Format</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setPerformerForm({ ...performerForm, isGroup: false })}
                    className={`btn btn-sm ${!performerForm.isGroup ? 'btn-primary' : 'btn-outline'}`}
                    style={{ flex: 1 }}
                  >
                    Solo Act
                  </button>
                  <button
                    type="button"
                    onClick={() => setPerformerForm({ ...performerForm, isGroup: true })}
                    className={`btn btn-sm ${performerForm.isGroup ? 'btn-secondary' : 'btn-outline'}`}
                    style={{ flex: 1 }}
                  >
                    Group / Team
                  </button>
                </div>
              </div>

              {performerForm.isGroup && (
                <div className="form-group" style={{ padding: '12px', borderRadius: 'var(--radius-sm)', background: 'rgba(15, 23, 42, 0.55)', border: '1px solid var(--border-glass)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Group Members</label>
                    <button type="button" onClick={handleAddGroupMember} className="btn btn-outline btn-sm" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                      <Plus size={13} /> Add Member
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {performerForm.groupMembers.map((member, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 0.8fr auto', gap: '6px', alignItems: 'center' }}>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Member name"
                          required
                          value={member.name}
                          onChange={(e) => handleGroupMemberChange(idx, 'name', e.target.value)}
                          style={{ padding: '8px 10px', fontSize: '0.82rem' }}
                        />
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Course"
                          value={member.course}
                          onChange={(e) => handleGroupMemberChange(idx, 'course', e.target.value)}
                          style={{ padding: '8px 10px', fontSize: '0.82rem' }}
                        />
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Sem/Yr"
                          value={member.year}
                          onChange={(e) => handleGroupMemberChange(idx, 'year', e.target.value)}
                          style={{ padding: '8px 10px', fontSize: '0.82rem' }}
                        />
                        {performerForm.groupMembers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveGroupMember(idx)}
                            className="btn btn-danger btn-sm"
                            style={{ padding: '7px' }}
                            title="Remove member"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Required Slot Duration (Minutes)</label>
                <input 
                  type="number"
                  className="form-control"
                  min="5"
                  max="45"
                  required
                  value={performerForm.durationMinutes}
                  onChange={(e) => setPerformerForm({ ...performerForm, durationMinutes: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Technical / Stage Requirements</label>
                <textarea 
                  className="form-control"
                  rows="3"
                  placeholder="e.g. 2 Wireless Mics, Guitar Amp, Backing Track Audio Jack"
                  value={performerForm.technicalRequirements}
                  onChange={(e) => setPerformerForm({ ...performerForm, technicalRequirements: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" onClick={() => setShowPerformerModal(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" disabled={submittingPerformer} className="btn btn-secondary">
                  <Send size={16} />
                  {submittingPerformer ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default EventDetailsPage;
