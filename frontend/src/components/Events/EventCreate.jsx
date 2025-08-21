import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import eventService from '../../services/events';

const categories = [
  { value: 'conference', label: 'Conference' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'meetup', label: 'Meetup' },
  { value: 'webinar', label: 'Webinar' },
  { value: 'concert', label: 'Concert' },
  { value: 'festival', label: 'Festival' },
  { value: 'sports', label: 'Sports' },
  { value: 'networking', label: 'Networking' },
  { value: 'exhibition', label: 'Exhibition' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'competition', label: 'Competition' },
  { value: 'party', label: 'Party' },
  { value: 'charity', label: 'Charity Event' },
  { value: 'performance', label: 'Live Performance' },
  { value: 'other', label: 'Other' }
];


const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f7f9fa'
  },
  paper: {
    padding: '2rem 2.5rem',
    marginTop: '3rem',
    width: '100%',
    maxWidth: 700,
    borderRadius: 16,
    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
    background: 'linear-gradient(135deg, #f7f9fa 60%, #e3f2fd 100%)'
  },
  title: {
    fontWeight: 700,
    color: '#1976d2',
    textAlign: 'center',
    marginBottom: 24,
    letterSpacing: 1,
    fontSize: '2.2rem'
  },
  form: {
    maxWidth: 600,
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 18
  },
  label: {
    fontWeight: 600,
    marginBottom: 6,
    color: '#333',
    fontSize: 16
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #cfd8dc',
    fontSize: 16,
    background: '#fff',
    marginBottom: 2,
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
  },
  inputDisabled: {
    background: '#f0f0f0',
    color: '#aaa'
  },
  textarea: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #cfd8dc',
    fontSize: 16,
    background: '#fff',
    minHeight: 80,
    resize: 'vertical',
    marginBottom: 2,
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
  },
  select: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #cfd8dc',
    fontSize: 16,
    background: '#fff',
    marginBottom: 2,
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
  },
  switchRow: {
    display: 'flex',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
    gap: 10
  },
  switchOuter: {
    width: 44,
    height: 24,
    borderRadius: 12,
    background: '#cfd8dc',
    position: 'relative',
    cursor: 'pointer',
    transition: 'background 0.2s'
  },
  switchOuterChecked: {
    background: '#1976d2'
  },
  switchKnob: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 20,
    height: 20,
    borderRadius: '50%',
    background: '#fff',
    boxShadow: '0 1px 4px rgba(0,0,0,0.10)',
    transition: 'left 0.2s'
  },
  switchKnobChecked: {
    left: 22
  },
  button: {
    marginTop: 24,
    padding: '14px 0',
    fontWeight: 600,
    borderRadius: 8,
    background: 'linear-gradient(90deg, #1976d2 60%, #42a5f5 100%)',
    color: '#fff',
    fontSize: '1.1rem',
    letterSpacing: 0.5,
    border: 'none',
    boxShadow: '0 2px 8px rgba(25, 118, 210, 0.10)',
    cursor: 'pointer',
    transition: 'background 0.2s'
  }
};

function CustomSwitch({ checked, onChange }) {
  return (
    <div
      style={{
        ...styles.switchOuter,
        ...(checked ? styles.switchOuterChecked : {})
      }}
      onClick={() => onChange(!checked)}
      tabIndex={0}
      role="checkbox"
      aria-checked={checked}
      onKeyDown={e => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onChange(!checked);
        }
      }}
    >
      <div
        style={{
          ...styles.switchKnob,
          ...(checked ? styles.switchKnobChecked : {})
        }}
      />
    </div>
  );
}

const EventCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    location: '',
    category: 'conference',
    is_online: false
  });

  const { user, logout } = useAuth();
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const userStr = localStorage.getItem('user');
      const token = userStr ? JSON.parse(userStr).accesstoken : null;
      await eventService.createEvent(formData, token);
      navigate('/events');
    } catch (err) {
      if (err && (err.status === 401 || (err.response && err.response.status === 401))) {
        setError('Your session has expired. Please log in again.');
        if (logout) logout();
        navigate('/login');
      } else {
        setError('An error occurred while creating the event.');
        console.error(err);
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.paper}>
        <div style={styles.title}>Create New Event</div>
        {error && (
          <div style={{ color: '#d32f2f', marginBottom: 16, textAlign: 'center', fontWeight: 500 }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div>
            <div style={styles.label}>Event Title</div>
            <input
              type="text"
              style={styles.input}
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              required
              placeholder="Enter event title"
            />
          </div>
          <div>
            <div style={styles.label}>Description</div>
            <textarea
              style={styles.textarea}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              required
              placeholder="Describe your event"
              minLength={3}
            />
          </div>
          <div>
            <div style={styles.label}>Start Date &amp; Time</div>
            <input
              type="datetime-local"
              style={styles.input}
              value={formData.start_date}
              onChange={e => setFormData({ ...formData, start_date: e.target.value })}
              required
            />
          </div>
          <div>
            <div style={styles.label}>End Date &amp; Time</div>
            <input
              type="datetime-local"
              style={styles.input}
              value={formData.end_date}
              onChange={e => setFormData({ ...formData, end_date: e.target.value })}
              required
            />
          </div>
          <div>
            <div style={styles.label}>Location</div>
            <input
              type="text"
              style={{
                ...styles.input,
                ...(formData.is_online ? styles.inputDisabled : {})
              }}
              value={formData.location}
              onChange={e => setFormData({ ...formData, location: e.target.value })}
              required={!formData.is_online}
              disabled={formData.is_online}
              placeholder="Event location"
            />
          </div>
          <div>
            <div style={styles.label}>Category</div>
            <select
              style={styles.select}
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
            >
              {categories.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.switchRow}>
            <CustomSwitch
              checked={formData.is_online}
              onChange={checked => setFormData({ ...formData, is_online: checked })}
            />
            <span style={{ fontWeight: 500, color: '#1976d2', fontSize: 15 }}>
              Online Event
            </span>
          </div>
          <button
            type="submit"
            style={styles.button}
            onMouseOver={e => (e.currentTarget.style.background = 'linear-gradient(90deg, #1565c0 60%, #1976d2 100%)')}
            onMouseOut={e => (e.currentTarget.style.background = 'linear-gradient(90deg, #1976d2 60%, #42a5f5 100%)')}
          >
            Create Event
          </button>
        </form>
      </div>
    </div>
  );
};

export default EventCreate;