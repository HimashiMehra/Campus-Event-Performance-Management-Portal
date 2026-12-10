import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import {
  Calendar,
  MapPin,
  Search,
  Music,
  Award,
  ArrowRight,
  Sparkles,
  Clock,
  Mic,
  CheckCircle,
  Layers,
  Filter
} from 'lucide-react';

const HomePage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [registeredEventIds, setRegisteredEventIds] = useState(new Set());
  const [registeringId, setRegisteringId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (user) {
      fetchMyRegistrations();
    } else {
      setRegisteredEventIds(new Set());
    }
  }, [user]);

  const fetchEvents = async () => {
    try {
      const res = await API.get('/events');
      if (res.data && res.data.data) {
        setEvents(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRegistrations = async () => {
    try {
      const res = await API.get('/attendees/my-registrations');
      if (res.data?.data) {
        const ids = new Set(res.data.data.map((r) => String(r.event?._id || r.event)));
        setRegisteredEventIds(ids);
      }
    } catch (error) {
      console.error('Failed to load registrations:', error);
    }
  };

  const handleQuickRegister = async (eventId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setRegisteringId(eventId);
    try {
      await API.post(`/events/${eventId}/attendees`);
      setRegisteredEventIds((prev) => new Set(prev).add(String(eventId)));
      fetchEvents();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to register for event');
    } finally {
      setRegisteringId(null);
    }
  };

  const filteredEvents = events.filter((evt) => {
    const matchesSearch =
      evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (evt.description && evt.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || evt.type === selectedCategory;
    const evtStatus = (evt.status || 'upcoming').toLowerCase();
    const matchesStatus = selectedStatus === 'all' || evtStatus === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const liveEvents = filteredEvents.filter((e) => (e.status || '').toLowerCase() === 'live');
  const upcomingEvents = filteredEvents.filter((e) => (e.status || 'upcoming').toLowerCase() === 'upcoming');
  const pastEvents = filteredEvents.filter((e) => (e.status || '').toLowerCase() === 'past');

  // Featured event in the Hero Spotlight: prefer first live event, fallback to first event
  const featuredEvent =
    events.find((e) => (e.status || '').toLowerCase() === 'live') || events[0] || null;

  const scrollToEvents = () => {
    document.getElementById('events-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderEventCard = (evt) => {
    const isRegistered = registeredEventIds.has(String(evt._id));
    const statusLower = (evt.status || 'upcoming').toLowerCase();

    return (
      <div
        key={evt._id}
        className="glass-card-interactive"
        style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
      >
        <div>
          {/* Banner Image */}
          <div
            style={{
              height: '175px',
              width: '100%',
              overflow: 'hidden',
              position: 'relative',
              background:
                evt.type === 'cultural'
                  ? 'linear-gradient(135deg, rgba(236,72,153,0.35), rgba(99,102,241,0.35))'
                  : 'linear-gradient(135deg, rgba(99,102,241,0.35), rgba(6,182,212,0.35))'
            }}
          >
            {evt.imageUrl ? (
              <img
                src={evt.imageUrl}
                alt={evt.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : null}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(11,15,25,0.85) 0%, rgba(11,15,25,0.15) 60%)'
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                flexWrap: 'wrap'
              }}
            >
              <span
                className={`badge ${evt.type === 'cultural' ? 'badge-cultural' : 'badge-conference'}`}
                style={{ backdropFilter: 'blur(8px)', background: 'rgba(15, 23, 42, 0.78)' }}
              >
                {evt.type === 'cultural' ? <Music size={11} /> : <Award size={11} />}
                {evt.type}
              </span>
              <span
                className={`badge ${
                  statusLower === 'live'
                    ? 'badge-success'
                    : statusLower === 'past'
                    ? 'badge-danger'
                    : 'badge-warning'
                }`}
                style={{ backdropFilter: 'blur(8px)', background: 'rgba(15, 23, 42, 0.78)' }}
              >
                {statusLower === 'live' ? 'LIVE' : statusLower}
              </span>
            </div>
          </div>

          {/* Card Body */}
          <div style={{ padding: '18px 20px 14px 20px' }}>
            <h3 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '10px', lineHeight: 1.35 }}>
              {evt.title}
            </h3>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
                marginBottom: '14px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Calendar size={14} color="#a5b4fc" />
                <span>{new Date(evt.startTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <MapPin size={14} color="#f472b6" />
                <span>{evt.venue}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 3-Action Row */}
        <div
          style={{
            padding: '0 20px 18px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap'
          }}
        >
          <Link to={`/events/${evt._id}`} className="btn btn-outline btn-sm" style={{ flex: 1, fontSize: '0.8rem' }}>
            Details
          </Link>

          {evt.type === 'cultural' && (
            <Link
              to={`/events/${evt._id}?perform=true`}
              className="btn btn-sm"
              style={{
                flex: 1,
                fontSize: '0.8rem',
                background: 'rgba(168, 85, 247, 0.18)',
                border: '1px solid rgba(168, 85, 247, 0.4)',
                color: '#d8b4fe'
              }}
            >
              <Mic size={13} /> Perform
            </Link>
          )}

          {isRegistered ? (
            <span
              className="btn btn-sm"
              style={{
                flex: 1,
                fontSize: '0.8rem',
                background: 'rgba(16, 185, 129, 0.18)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                color: '#34d399',
                cursor: 'default'
              }}
            >
              <CheckCircle size={13} /> Registered
            </span>
          ) : (
            <button
              type="button"
              disabled={registeringId === evt._id}
              onClick={() => handleQuickRegister(evt._id)}
              className="btn btn-primary btn-sm"
              style={{ flex: 1, fontSize: '0.8rem' }}
            >
              {registeringId === evt._id ? 'Saving...' : 'Register'}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ paddingBottom: '70px', paddingTop: '28px' }}>
      {/* SPLIT HERO SECTION */}
      <section className="container" style={{ marginBottom: '34px' }}>
        <div
          className="glass-panel"
          style={{
            padding: '34px',
            background:
              'linear-gradient(135deg, rgba(17, 22, 43, 0.92) 0%, rgba(22, 18, 46, 0.92) 100%)',
            border: '1px solid rgba(129, 140, 248, 0.22)'
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '32px',
              alignItems: 'center'
            }}
          >
            {/* Hero Left */}
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 14px',
                  background: 'rgba(99, 102, 241, 0.14)',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                  borderRadius: 'var(--radius-full)',
                  color: '#a5b4fc',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  marginBottom: '18px'
                }}
              >
                <Sparkles size={14} color="#818cf8" />
                Campus Academic Conferences &amp; Cultural Events
              </div>

              <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.85rem)', fontWeight: 800, lineHeight: 1.12, marginBottom: '16px' }}>
                Campus Event &amp;
                <br />
                Performance
                <br />
                <span className="gradient-text">Management Portal</span>
              </h1>

              <p style={{ fontSize: '0.96rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '24px', maxWidth: '500px' }}>
                Discover academic conferences and cultural performances. Register for event attendance or apply as a performer for allocated stage slots.
              </p>

              {/* Hero CTAs */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
                <button type="button" onClick={scrollToEvents} className="btn btn-primary">
                  <Sparkles size={16} />
                  Explore Events
                  <ArrowRight size={16} />
                </button>
                <Link
                  to={user?.role === 'admin' ? '/admin-dashboard' : '/student-dashboard'}
                  className="btn btn-outline"
                  style={{ background: 'rgba(255,255,255,0.04)' }}
                >
                  <Layers size={16} />
                  {user?.role === 'admin' ? 'Admin Dashboard' : 'My Applications'}
                </Link>
              </div>

              {/* 3 Mini Category Highlights */}
              <div
                style={{
                  borderTop: '1px solid var(--border-glass)',
                  paddingTop: '18px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '14px'
                }}
              >
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#818cf8' }}>Conference</h4>
                  <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Academic Sessions &amp; Keynotes
                  </p>
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#c084fc' }}>Cultural</h4>
                  <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Stage Performances &amp; Acts
                  </p>
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f472b6' }}>Slot Allocations</h4>
                  <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Admin Approved Stage Slots
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Right: Featured Live/Upcoming Event Spotlight Card */}
            {featuredEvent && (
              <div
                style={{
                  background: 'rgba(11, 15, 29, 0.85)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 'var(--radius-md)',
                  padding: '20px',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.45)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span
                    className="badge"
                    style={{
                      background:
                        (featuredEvent.status || '').toLowerCase() === 'live'
                          ? 'rgba(139, 92, 246, 0.25)'
                          : 'rgba(99, 102, 241, 0.2)',
                      color: '#e9d5ff',
                      border: '1px solid rgba(168, 85, 247, 0.4)'
                    }}
                  >
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        background: (featuredEvent.status || '').toLowerCase() === 'live' ? '#ef4444' : '#34d399',
                        display: 'inline-block'
                      }}
                    />
                    {(featuredEvent.status || '').toLowerCase() === 'live' ? 'LIVE EVENT' : 'FEATURED EVENT'}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                    {featuredEvent.type}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {featuredEvent.type === 'cultural' ? <Music size={20} color="white" /> : <Award size={20} color="white" />}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.25 }}>
                      {featuredEvent.title}
                    </h3>
                    <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {featuredEvent.track || featuredEvent.description}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    position: 'relative',
                    height: '150px',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    marginBottom: '14px',
                    background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(236,72,153,0.3))'
                  }}
                >
                  {featuredEvent.imageUrl && (
                    <img
                      src={featuredEvent.imageUrl}
                      alt={featuredEvent.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(10,14,26,0.9) 0%, transparent 65%)'
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '10px',
                      left: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.78rem',
                      color: 'white'
                    }}
                  >
                    <MapPin size={14} color="#f472b6" />
                    <span>{featuredEvent.venue}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} color="#a5b4fc" />
                    {new Date(featuredEvent.startTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                  <Link to={`/events/${featuredEvent._id}`} className="btn btn-primary btn-sm">
                    View Details
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FILTER & SEARCH BAR */}
      <section id="events-section" className="container" style={{ marginBottom: '26px' }}>
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <button
            onClick={() => setSelectedCategory('all')}
            className={`btn btn-sm ${selectedCategory === 'all' ? 'btn-secondary' : 'btn-outline'}`}
          >
            <Sparkles size={14} /> All Events
          </button>
          <button
            onClick={() => setSelectedCategory('conference')}
            className={`btn btn-sm ${selectedCategory === 'conference' ? 'btn-primary' : 'btn-outline'}`}
          >
            <Award size={14} /> Conference
          </button>
          <button
            onClick={() => setSelectedCategory('cultural')}
            className={`btn btn-sm ${selectedCategory === 'cultural' ? 'btn-secondary' : 'btn-outline'}`}
          >
            <Music size={14} /> Cultural
          </button>
        </div>

        {/* Status + Search + Showing Count Bar */}
        <div
          className="glass-panel"
          style={{
            padding: '12px 16px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={15} color="var(--text-muted)" />
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Status:</span>
              <select
                className="form-control"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
                aria-label="Filter by event status"
              >
                <option value="all">All Statuses</option>
                <option value="live">Live Now</option>
                <option value="upcoming">Upcoming</option>
                <option value="past">Past</option>
              </select>
            </div>

            <div style={{ position: 'relative', minWidth: '220px', flex: 1, maxWidth: '380px' }}>
              <Search
                size={15}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                className="form-control"
                placeholder="Search title, venue, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ padding: '7px 12px 7px 36px', fontSize: '0.84rem' }}
              />
            </div>
          </div>

          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Showing <strong style={{ color: 'var(--text-main)' }}>{filteredEvents.length}</strong> events
          </span>
        </div>
      </section>

      {/* LIVE EVENTS NOW IN PROGRESS BANNER */}
      {!loading && liveEvents.length > 0 && (
        <section className="container" style={{ marginBottom: '30px' }}>
          <div
            className="glass-panel"
            style={{
              padding: '20px 24px',
              background: 'linear-gradient(90deg, rgba(88, 28, 48, 0.45) 0%, rgba(46, 16, 65, 0.45) 100%)',
              border: '1px solid rgba(239, 68, 68, 0.3)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '0.92rem', letterSpacing: '0.03em' }}>
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 10px #ef4444' }} />
                LIVE EVENTS NOW IN PROGRESS
              </div>
              <span className="badge badge-danger">{liveEvents.length} Live</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
              {liveEvents.map((evt) => (
                <div
                  key={evt._id}
                  style={{
                    padding: '16px 18px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(11, 15, 29, 0.78)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '14px',
                    flexWrap: 'wrap'
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#f87171' }}>
                      {evt.type}
                    </span>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, marginTop: '2px' }}>{evt.title}</h4>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <MapPin size={13} /> {evt.venue}
                    </p>
                  </div>
                  <Link to={`/events/${evt._id}`} className="btn btn-secondary btn-sm">
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* UPCOMING & PAST EVENTS GRID */}
      <section className="container">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <p>Loading events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '50px 20px' }}>
            <Calendar size={48} color="var(--text-dim)" style={{ marginBottom: '16px' }} />
            <h3>No events found</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>
              Try adjusting your search criteria or filter options.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '34px' }}>
            {upcomingEvents.length > 0 && (
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar size={18} color="#a5b4fc" />
                  Upcoming Events ({upcomingEvents.length})
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '22px' }}>
                  {upcomingEvents.map(renderEventCard)}
                </div>
              </div>
            )}

            {pastEvents.length > 0 && (
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                  <Clock size={18} />
                  Past Events ({pastEvents.length})
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '22px' }}>
                  {pastEvents.map(renderEventCard)}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
