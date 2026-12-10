import React, { useState, useEffect, useRef } from 'react';
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, X, Check } from 'lucide-react';

const DateTimePicker = ({ label, value, onChange, placeholder = "Select Date & Time", required = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef(null);

  // Parsing initial value or default to current date
  const parseInitialDate = (val) => {
    if (!val) return new Date();
    const d = new Date(val);
    return isNaN(d.getTime()) ? new Date() : d;
  };

  const initialDate = parseInitialDate(value);
  
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth());
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [selectedDay, setSelectedDay] = useState(initialDate.getDate());
  
  // Time state (12-hour format)
  const get12Hour = (dateObj) => {
    let h = dateObj.getHours();
    return h % 12 === 0 ? 12 : h % 12;
  };
  const getAmPm = (dateObj) => (dateObj.getHours() >= 12 ? 'PM' : 'AM');

  const [hours, setHours] = useState(get12Hour(initialDate));
  const [minutes, setMinutes] = useState(initialDate.getMinutes());
  const [ampm, setAmpm] = useState(getAmPm(initialDate));

  // Sync internal state when value prop changes or popover opens
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        setCurrentMonth(d.getMonth());
        setCurrentYear(d.getFullYear());
        setSelectedDay(d.getDate());
        setHours(get12Hour(d));
        setMinutes(d.getMinutes());
        setAmpm(getAmPm(d));
      }
    }
  }, [value, isOpen]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Days in current month calculation
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Helper to format ISO string (YYYY-MM-DDTHH:mm)
  const formatISO = (year, month, day, hrs, mins, period) => {
    let militaryHours = Number(hrs);
    if (period === 'PM' && militaryHours < 12) militaryHours += 12;
    if (period === 'AM' && militaryHours === 12) militaryHours = 0;

    const pad = (n) => String(n).padStart(2, '0');
    return `${year}-${pad(month + 1)}-${pad(day)}T${pad(militaryHours)}:${pad(mins)}`;
  };

  // Action: SET
  const handleSet = () => {
    const formatted = formatISO(currentYear, currentMonth, selectedDay, hours, minutes, ampm);
    onChange(formatted);
    setIsOpen(false);
  };

  // Action: CLEAR
  const handleClear = () => {
    onChange('');
    setIsOpen(false);
  };

  // Human readable display
  const getDisplayValue = () => {
    if (!value) return '';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  return (
    <div className="form-group" style={{ position: 'relative' }} ref={popoverRef}>
      {label && <label className="form-label">{label}</label>}

      {/* Input Display Field */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="form-control"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          background: 'rgba(15, 23, 42, 0.8)',
          borderColor: isOpen ? '#6366f1' : 'var(--border-glass)',
          userSelect: 'none'
        }}
      >
        <span style={{ color: value ? 'var(--text-primary)' : 'var(--text-muted)' }}>
          {getDisplayValue() || placeholder}
        </span>
        <CalendarIcon size={18} color="#a5b4fc" />
      </div>

      {/* Popover Picker */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          zIndex: 100,
          marginTop: '6px',
          width: '320px',
          background: '#0f172a',
          border: '1px solid rgba(99, 102, 241, 0.4)',
          borderRadius: '16px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.8)',
          padding: '16px',
          color: '#f8fafc'
        }}>

          {/* Month Header Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <button 
              type="button"
              onClick={handlePrevMonth}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
            >
              <ChevronLeft size={20} />
            </button>

            <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
              {monthNames[currentMonth]} {currentYear}
            </span>

            <button 
              type="button"
              onClick={handleNextMonth}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Days of Week Header */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontSize: '0.75rem', color: '#64748b', marginBottom: '6px', fontWeight: 600 }}>
            {daysOfWeek.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          {/* Days Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '16px' }}>
            {/* Empty slots for month padding */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {/* Day Numbers */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const isSelected = dayNum === selectedDay;
              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => setSelectedDay(dayNum)}
                  style={{
                    height: '32px',
                    borderRadius: '8px',
                    border: 'none',
                    background: isSelected ? 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)' : 'transparent',
                    color: isSelected ? '#ffffff' : '#cbd5e1',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          {/* Time Picker Controls */}
          <div style={{
            padding: '10px 12px',
            background: 'rgba(30, 41, 59, 0.8)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <Clock size={16} color="#38bdf8" />
            
            {/* Hour Selector */}
            <select
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              style={{
                background: '#0f172a',
                color: '#f8fafc',
                border: '1px solid #334155',
                borderRadius: '6px',
                padding: '4px 6px',
                fontSize: '0.85rem'
              }}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                <option key={h} value={h}>{String(h).padStart(2, '0')}</option>
              ))}
            </select>

            <span style={{ fontWeight: 700 }}>:</span>

            {/* Minute Selector */}
            <select
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              style={{
                background: '#0f172a',
                color: '#f8fafc',
                border: '1px solid #334155',
                borderRadius: '6px',
                padding: '4px 6px',
                fontSize: '0.85rem'
              }}
            >
              {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                <option key={m} value={m}>{String(m).padStart(2, '0')}</option>
              ))}
            </select>

            {/* AM / PM Selector */}
            <button
              type="button"
              onClick={() => setAmpm(ampm === 'AM' ? 'PM' : 'AM')}
              style={{
                background: ampm === 'PM' ? '#6366f1' : '#0284c7',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {ampm}
            </button>
          </div>

          {/* Footer Action Buttons: CLEAR & SET */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'space-between' }}>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-outline btn-sm"
              style={{ flex: 1, borderColor: '#ef4444', color: '#fca5a5' }}
            >
              <X size={14} /> Clear
            </button>

            <button
              type="button"
              onClick={handleSet}
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
            >
              <Check size={14} /> Set
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default DateTimePicker;
