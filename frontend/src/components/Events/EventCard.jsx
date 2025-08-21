import { format } from 'date-fns';
import eventImageDefault from '../../assets/event-bg.jpg';

// Simple SVG icons to replace MUI icons
const CalendarIcon = ({ style }) => (
  <svg style={style} width="18" height="18" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="18" rx="3" fill="#1976d2" opacity="0.1"/>
    <rect x="3" y="8" width="18" height="14" rx="2" fill="#1976d2" opacity="0.2"/>
    <rect x="7" y="2" width="2" height="4" rx="1" fill="#1976d2"/>
    <rect x="15" y="2" width="2" height="4" rx="1" fill="#1976d2"/>
    <rect x="3" y="8" width="18" height="1" fill="#1976d2"/>
    <circle cx="8" cy="13" r="1" fill="#1976d2"/>
    <circle cx="12" cy="13" r="1" fill="#1976d2"/>
    <circle cx="16" cy="13" r="1" fill="#1976d2"/>
  </svg>
);

const LocationIcon = ({ style }) => (
  <svg style={style} width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" fill="#1976d2" opacity="0.7"/>
  </svg>
);

const OnlineIcon = ({ style }) => (
  <svg style={style} width="18" height="18" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="#42a5f5" opacity="0.15"/>
    <path d="M8 12a4 4 0 1 1 8 0 4 4 0 0 1-8 0zm4-6v2m0 8v2m6-6h-2m-8 0H4" stroke="#1976d2" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const InPersonIcon = ({ style }) => (
  <svg style={style} width="18" height="18" viewBox="0 0 24 24" fill="none">
    <rect x="4" y="8" width="16" height="10" rx="3" fill="#1976d2" opacity="0.12"/>
    <rect x="7" y="2" width="10" height="4" rx="2" fill="#1976d2" opacity="0.25"/>
    <rect x="4" y="8" width="16" height="1.5" fill="#1976d2" opacity="0.18"/>
    <circle cx="12" cy="13" r="2.5" fill="#1976d2" opacity="0.5"/>
  </svg>
);

const typeStyles = {
  online: {
    background: 'linear-gradient(90deg, #42a5f5 60%, #1976d2 100%)',
    color: '#fff',
    icon: <OnlineIcon style={{ marginRight: 6, verticalAlign: 'middle' }} />,
    label: 'Online'
  },
  inperson: {
    background: 'linear-gradient(90deg, #1976d2 60%, #42a5f5 100%)',
    color: '#fff',
    icon: <InPersonIcon style={{ marginRight: 6, verticalAlign: 'middle' }} />,
    label: 'In-Person'
  }
};

const styles = {
  card: {
    maxWidth: 370,
    minWidth: 0,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: 18,
    overflow: 'hidden',
    background: '#fff',
    boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
    transition: 'box-shadow 0.22s, transform 0.18s',
    margin: '0 auto',
    position: 'relative',
    border: '1.5px solid #e3eaf2',
    willChange: 'transform, box-shadow'
  },
  media: {
    width: '100%',
    height: 150,
    objectFit: 'cover',
    background: '#e3eaf2'
  },
  content: {
    flexGrow: 1,
    padding: 22,
    display: 'flex',
    flexDirection: 'column'
  },
  title: {
    fontSize: 23,
    fontWeight: 800,
    marginBottom: 7,
    color: '#1976d2',
    letterSpacing: '-0.5px',
    fontFamily: 'Inter, Arial, sans-serif'
  },
  desc: {
    fontSize: 15,
    color: '#607d8b',
    marginBottom: 16,
    fontFamily: 'Inter, Arial, sans-serif'
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8
  },
  icon: {
    marginRight: 6,
    verticalAlign: 'middle'
  },
  meta: {
    fontSize: 14,
    color: '#37474f',
    fontWeight: 500
  },
  chip: {
    display: 'inline-block',
    background: 'linear-gradient(90deg, #1976d2 60%, #42a5f5 100%)',
    color: '#fff',
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    padding: '4px 12px',
    marginTop: 6,
    marginBottom: 0,
    letterSpacing: '0.5px'
  },
  typeBadge: (type) => ({
    display: 'inline-flex',
    alignItems: 'center',
    background: typeStyles[type]?.background || '#e3eaf2',
    color: typeStyles[type]?.color || '#1976d2',
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 700,
    padding: '4px 12px',
    marginTop: 0,
    marginBottom: 8,
    letterSpacing: '0.5px',
    boxShadow: '0 1px 4px rgba(25, 118, 210, 0.08)'
  }),
  button: (type) => ({
    margin: 18,
    marginTop: 0,
    padding: '11px 0',
    width: 'calc(100% - 36px)',
    background: type === 'online'
      ? 'linear-gradient(90deg, #42a5f5 60%, #1976d2 100%)'
      : 'linear-gradient(90deg, #1976d2 60%, #42a5f5 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 9,
    fontWeight: 800,
    fontSize: 17,
    cursor: 'pointer',
    transition: 'background 0.2s, box-shadow 0.2s, transform 0.13s',
    boxShadow: '0 2px 10px rgba(25, 118, 210, 0.10)',
    letterSpacing: '0.5px'
  })
  // Removed invalid CSS-in-JS code for 'a' selector.
  // If you want to style anchor tags, use a style object and apply it directly to the element.
};

const getType = (event) => {
  // Accepts event.is_online (bool) or event.type ('online'|'inperson')
  if (typeof event.is_online === 'boolean') {
    return event.is_online ? 'online' : 'inperson';
  }
  if (typeof event.type === 'string') {
    return event.type.toLowerCase() === 'online' ? 'online' : 'inperson';
  }
  return 'inperson';
};

const EventCard = ({ event }) => {
  const type = getType(event);

  return (
    <div
      style={styles.card}
      tabIndex={0}
      aria-label={`Event card for ${event.title}`}
      onMouseOver={e => {
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(25, 118, 210, 0.18)';
        e.currentTarget.style.transform = 'translateY(-2px) scale(1.012)';
      }}
      onMouseOut={e => {
        e.currentTarget.style.boxShadow = styles.card.boxShadow;
        e.currentTarget.style.transform = 'none';
      }}
    >
      <img
        src={eventImageDefault}
        alt={event.title}
        style={styles.media}
        height={150}
      />
      <div style={styles.content}>
        <div style={styles.title}>{event.title}</div>
        <div style={styles.desc}>
          {event.description && event.description.length > 100
            ? event.description.substring(0, 100) + '...'
            : event.description}
        </div>
        <div style={styles.row}>
          <span style={styles.icon}><CalendarIcon /></span>
          <span style={styles.meta}>
            {format(new Date(event.start_date), 'PPPp')}
          </span>
        </div>
        <div style={styles.row}>
          <span style={styles.icon}><LocationIcon /></span>
          <span style={styles.meta}>{event.location}</span>
        </div>
        <div style={styles.row}>
          <span style={styles.typeBadge(type)}>
            {typeStyles[type]?.icon}
            {typeStyles[type]?.label}
          </span>
          <span style={styles.chip}>{event.category}</span>
        </div>
      </div>
      <a
        href={`/events/${event.id}`}
        style={{ ...styles.button(type), textDecoration: 'none' }}
        onMouseOver={e => (e.currentTarget.style.background =
          type === 'online'
            ? 'linear-gradient(90deg, #1565c0 60%, #1976d2 100%)'
            : 'linear-gradient(90deg, #1565c0 60%, #1976d2 100%)')}
        onMouseOut={e => (e.currentTarget.style.background =
          type === 'online'
            ? 'linear-gradient(90deg, #42a5f5 60%, #1976d2 100%)'
            : 'linear-gradient(90deg, #1976d2 60%, #42a5f5 100%)')}
        tabIndex={0}
        aria-label={`View details for ${event.title}`}
      >
        {type === 'online' ? 'Join Online' : 'View Details'}
      </a>
    </div>
  );
};

export default EventCard;