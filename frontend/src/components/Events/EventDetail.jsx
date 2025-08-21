import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import eventImageDefault from '../../assets/event-bg.jpg';
import eventService from '../../services/events';
import TicketSelection from './TicketSelection';

// Simple icons as SVGs for demonstration
const CalendarIcon = ({ style }) => (
  <svg style={style} width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="3" fill="#1976d2" opacity="0.1"/><rect x="3" y="8" width="18" height="14" rx="2" fill="#1976d2" opacity="0.2"/><rect x="7" y="2" width="2" height="4" rx="1" fill="#1976d2"/><rect x="15" y="2" width="2" height="4" rx="1" fill="#1976d2"/><rect x="3" y="8" width="18" height="1" fill="#1976d2"/><circle cx="8" cy="13" r="1" fill="#1976d2"/><circle cx="12" cy="13" r="1" fill="#1976d2"/><circle cx="16" cy="13" r="1" fill="#1976d2"/></svg>
);
const EventIcon = ({ style }) => (
  <svg style={style} width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="16" rx="3" fill="#1976d2" opacity="0.1"/><rect x="3" y="9" width="18" height="12" rx="2" fill="#1976d2" opacity="0.2"/><rect x="7" y="2" width="2" height="4" rx="1" fill="#1976d2"/><rect x="15" y="2" width="2" height="4" rx="1" fill="#1976d2"/><rect x="3" y="9" width="18" height="1" fill="#1976d2"/><circle cx="12" cy="15" r="3" fill="#1976d2"/></svg>
);
const LocationIcon = ({ style }) => (
  <svg style={style} width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" fill="#1976d2" opacity="0.7"/></svg>
);

const styles = {
  root: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '32px 16px',
    background: '#f7f9fa',
    minHeight: '100vh',
    fontFamily: 'Inter, Arial, sans-serif'
  },
  flexWrap: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '32px',
    alignItems: 'flex-start'
  },
  left: {
    flex: '2 1 60%',
    minWidth: 320
  },
  right: {
    flex: '1 1 320px',
    minWidth: 280,
    alignSelf: 'flex-start',
    position: 'sticky',
    top: 20,
    height: 'fit-content'
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    background: '#fff',
    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
    padding: 0
  },
  cardInner: {
    padding: 32
  },
  eventImage: {
    width: '100%',
    height: 320,
    objectFit: 'cover',
    display: 'block'
  },
  eventTitle: {
    fontSize: 32,
    fontWeight: 700,
    marginBottom: 16,
    color: '#1565c0',
    lineHeight: 1.2
  },
  eventMetaRow: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 16,
    flexWrap: 'wrap',
    gap: 16
  },
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    background: '#e3eafc',
    color: '#1976d2',
    borderRadius: 16,
    padding: '4px 12px',
    fontWeight: 600,
    fontSize: 14,
    marginRight: 8
  },
  chipIcon: {
    marginRight: 6,
    verticalAlign: 'middle'
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    marginRight: 16,
    fontSize: 15,
    color: '#555'
  },
  metaIcon: {
    marginRight: 6,
    verticalAlign: 'middle'
  },
  divider: {
    border: 0,
    borderTop: '1px solid #e0e0e0',
    margin: '24px 0'
  },
  eventDesc: {
    fontSize: 17,
    color: '#222',
    whiteSpace: 'pre-line'
  },
  rightCard: {
    borderRadius: 16,
    background: '#fff',
    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
    padding: 24,
    marginBottom: 24
  },
  rightTitle: {
    fontSize: 22,
    fontWeight: 600,
    marginBottom: 16,
    color: '#1976d2'
  },
  ticketList: {
    marginBottom: 16
  },
  ticketListTitle: {
    fontSize: 15,
    color: '#888',
    marginBottom: 8,
    fontWeight: 500
  },
  ticketRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: '#f5f5f5',
    borderRadius: 8,
    padding: '8px 16px',
    marginBottom: 8
  },
  ticketName: {
    fontWeight: 500,
    fontSize: 15
  },
  ticketPrice: {
    color: '#1976d2',
    fontWeight: 500,
    fontSize: 15
  },
  ticketQty: {
    color: '#888',
    fontSize: 14
  },
  registerBtn: (disabled) => ({
    width: '100%',
    marginTop: 16,
    padding: '14px 0',
    background: disabled
      ? 'linear-gradient(90deg, #b0bec5 60%, #cfd8dc 100%)'
      : 'linear-gradient(90deg, #1976d2 60%, #42a5f5 100%)',
    color: '#fff',
    fontWeight: 600,
    fontSize: 18,
    border: 'none',
    borderRadius: 8,
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'background 0.2s'
  }),
  spinnerBox: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200
  },
  spinner: {
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #1976d2',
    borderRadius: '50%',
    width: 40,
    height: 40,
    animation: 'spin 1s linear infinite'
  },
  error: {
    color: '#d32f2f',
    textAlign: 'center',
    margin: '32px 0',
    fontSize: 18
  }
};

const dummyTickets = [
  { id: 1, name: 'General Admission', price: 299, quantity: 50 },
  { id: 2, name: 'VIP', price: 999, quantity: 10 },
  { id: 3, name: 'Student', price: 99, quantity: 100 }
];

const EventDetail = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await eventService.getEventById(id);
        setEvent(data);
      } catch (err) {
        setError(err?.message || 'Failed to load event');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleRegister = () => {
    setRegistered(true);
  };

  if (loading) {
    return (
      <div style={styles.spinnerBox}>
        <div style={styles.spinner} />
        <style>
          {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
        </style>
      </div>
    );
  }

  if (error) {
    return <div style={styles.error}>{error}</div>;
  }

  if (!event) return null;

  return (
    <div style={styles.root}>
      <div style={styles.flexWrap}>
        {/* Left: Event Details */}
        <div style={styles.left}>
          <div style={styles.card}>
            <img
              src={eventImageDefault}
              alt={event.title}
              style={styles.eventImage}
            />
            <div style={styles.cardInner}>
              <div style={styles.eventTitle}>{event.title}</div>
              <div style={styles.eventMetaRow}>
                <span style={styles.chip}>
                  <span style={styles.chipIcon}><EventIcon /></span>
                  {event.category ? event.category.charAt(0).toUpperCase() + event.category.slice(1) : 'Other'}
                </span>
                {event.start_date && (
                  <span style={styles.meta}>
                    <span style={styles.metaIcon}><CalendarIcon /></span>
                    {new Date(event.start_date).toLocaleString()}
                  </span>
                )}
                {event.location && (
                  <span style={styles.meta}>
                    <span style={styles.metaIcon}><LocationIcon /></span>
                    {event.location}
                  </span>
                )}
              </div>
              <hr style={styles.divider} />
              {event.description && (
                <div style={styles.eventDesc}>{event.description}</div>
              )}
            </div>
          </div>
        </div>
        {/* Right: Tickets & Registration */}
        <div style={styles.right}>
          <div style={styles.rightCard}>
            <div style={styles.rightTitle}>Get Tickets</div>
            <div style={styles.ticketList}>
              <div style={styles.ticketListTitle}>Available Tickets:</div>
              {dummyTickets.map((ticket, idx) => (
                <div key={ticket.id || idx} style={styles.ticketRow}>
                  <span style={styles.ticketName}>{ticket.name}</span>
                  <span style={styles.ticketPrice}>{ticket.price ? `₹${ticket.price}` : 'Free'}</span>
                  <span style={styles.ticketQty}>
                    {typeof ticket.quantity === 'number'
                      ? `Available: ${ticket.quantity}`
                      : 'Available: N/A'}
                  </span>
                </div>
              ))}
            </div>
            <TicketSelection
              tickets={dummyTickets}
              eventId={event?.id || 1}
            />
            <button
              style={styles.registerBtn(registered)}
              onClick={handleRegister}
              disabled={registered}
            >
              {registered ? 'Registered' : 'Register Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;