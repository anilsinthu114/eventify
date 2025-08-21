import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import heroImage from '../assets/hero-image.jpg'; // Ensure the path is correct
import { useAuth } from '../context/AuthContext';

// SVG icons as React components (replacing MUI icons)
const EventIcon = ({ style }) => (
  <svg style={style} width="64" height="64" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="18" rx="3" fill="#2196f3" opacity="0.12"/>
    <rect x="3" y="8" width="18" height="14" rx="2" fill="#2196f3" opacity="0.18"/>
    <rect x="7" y="2" width="2" height="4" rx="1" fill="#2196f3"/>
    <rect x="15" y="2" width="2" height="4" rx="1" fill="#2196f3"/>
    <rect x="7" y="12" width="2" height="2" rx="1" fill="#2196f3"/>
    <rect x="11" y="12" width="2" height="2" rx="1" fill="#2196f3"/>
    <rect x="15" y="12" width="2" height="2" rx="1" fill="#2196f3"/>
  </svg>
);
const PeopleIcon = ({ style }) => (
  <svg style={style} width="64" height="64" viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="8" r="4" fill="#2196f3" opacity="0.18"/>
    <circle cx="15" cy="10" r="3" fill="#2196f3" opacity="0.12"/>
    <ellipse cx="9" cy="18" rx="7" ry="4" fill="#2196f3" opacity="0.12"/>
    <ellipse cx="15" cy="18" rx="4" ry="2" fill="#2196f3" opacity="0.18"/>
  </svg>
);
const CreateIcon = ({ style }) => (
  <svg style={style} width="64" height="64" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="17" width="18" height="4" rx="2" fill="#2196f3" opacity="0.12"/>
    <rect x="13.5" y="4.5" width="6" height="6" rx="1" transform="rotate(45 13.5 4.5)" fill="#2196f3" opacity="0.18"/>
    <rect x="6" y="14" width="12" height="2" rx="1" fill="#2196f3"/>
  </svg>
);

// Explanation for "why after login user Header not changing":
// The Header component reads the user from sessionStorage directly, while HomePage uses the user from AuthContext.
// If AuthContext does not update (or does not trigger a re-render) after login, HomePage and Header may be out of sync.
// To ensure the Header updates after login, you should:
// 1. Make sure AuthContext triggers a re-render on login/logout (e.g., by using useState/useReducer for user).
// 2. If Header reads from sessionStorage, HomePage should also read from sessionStorage or both should use AuthContext.
// 3. If you want HomePage to always reflect the latest session user (like Header), you can read from sessionStorage and force a re-render on storage changes.

const getSessionUser = () => {
  try {
    const userStr = sessionStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    return null;
  }
};

const HomePage = () => {
  // Use AuthContext for isAuthenticated, but also listen to sessionStorage for user changes
  const { isAuthenticated } = useAuth();

  // Local state to track session user and force re-render on login/logout
  const [sessionUser, setSessionUser] = useState(getSessionUser());

  useEffect(() => {
    // Listen for storage changes (e.g., login in another tab)
    const handleStorage = () => {
      setSessionUser(getSessionUser());
    };
    window.addEventListener('storage', handleStorage);

    // Also update on mount in case sessionStorage changed
    setSessionUser(getSessionUser());

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Optionally, you can also listen for changes in AuthContext if it provides a user object

  const featuredEvents = [
    {
      id: 1,
      title: "Tech Conference 2024",
      date: "October 15, 2024",
      location: "San Francisco, CA",
      category: "Technology"
    },
    {
      id: 2,
      title: "Music Festival",
      date: "July 20-22, 2024",
      location: "Chicago, IL",
      category: "Music"
    },
    {
      id: 3,
      title: "Food Expo",
      date: "September 5, 2024",
      location: "New York, NY",
      category: "Food & Drink"
    }
  ];

  // Use sessionUser or isAuthenticated() for conditional rendering
  const authenticated = isAuthenticated && typeof isAuthenticated === 'function'
    ? isAuthenticated()
    : !!sessionUser;

  // Inline style objects for enhanced UI/UX
  const styles = {
    hero: {
      backgroundImage: `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url(${heroImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      color: 'white',
      padding: '120px 0 100px 0',
      textAlign: 'center',
      marginBottom: 64,
      position: 'relative',
      boxShadow: '0 8px 40px 0 rgba(0,0,0,0.18)',
      fontFamily: 'Inter, Arial, sans-serif',
      overflow: 'hidden'
    },
    heroTitle: {
      fontWeight: 800,
      fontSize: '3.2rem',
      letterSpacing: 1,
      textShadow: '0 4px 32px rgba(0,0,0,0.18)',
      marginBottom: 16,
      fontFamily: 'Inter, Arial, sans-serif'
    },
    heroSubtitle: {
      marginBottom: 32,
      maxWidth: 800,
      marginLeft: 'auto',
      marginRight: 'auto',
      fontSize: '1.35rem',
      color: '#f5f5f5',
      fontFamily: 'Inter, Arial, sans-serif'
    },
    heroButton: {
      padding: '14px 40px',
      fontWeight: 700,
      fontSize: '1.1rem',
      borderRadius: 10,
      boxShadow: '0 4px 16px 0 rgba(33,150,243,0.18)',
      transition: 'background 0.2s, box-shadow 0.2s, transform 0.1s',
      fontFamily: 'Inter, Arial, sans-serif',
      border: 'none',
      background: '#1976d2',
      color: '#fff',
      cursor: 'pointer',
      margin: '0 8px'
    },
    heroButtonOutlined: {
      padding: '14px 40px',
      fontWeight: 700,
      fontSize: '1.1rem',
      borderRadius: 10,
      border: '2px solid #fff',
      color: '#fff',
      background: 'rgba(255,255,255,0.08)',
      transition: 'background 0.2s, color 0.2s, border 0.2s, box-shadow 0.2s, transform 0.1s',
      fontFamily: 'Inter, Arial, sans-serif',
      cursor: 'pointer',
      margin: '0 8px'
    },
    featuresSection: {
      marginBottom: 80,
      maxWidth: 1200,
      marginLeft: 'auto',
      marginRight: 'auto'
    },
    featurePaper: {
      padding: 32,
      height: '100%',
      borderRadius: 18,
      textAlign: 'center',
      boxShadow: '0 4px 32px 0 rgba(33,150,243,0.08)',
      transition: 'transform 0.15s, box-shadow 0.15s',
      cursor: 'pointer',
      background: '#fff',
      margin: '0 0 24px 0'
    },
    featurePaperHover: {
      transform: 'translateY(-6px) scale(1.03)',
      boxShadow: '0 8px 40px 0 rgba(33,150,243,0.16)'
    },
    featureIcon: {
      fontSize: 64,
      marginBottom: 12,
      color: '#1976d2',
      filter: 'drop-shadow(0 4px 24px #2196f355)',
      animation: 'popIn 0.7s'
    },
    featureTitle: {
      fontWeight: 700,
      fontSize: '1.4rem',
      marginBottom: 10,
      fontFamily: 'Inter, Arial, sans-serif'
    },
    featureDesc: {
      color: '#555',
      fontSize: '1.05rem',
      fontFamily: 'Inter, Arial, sans-serif'
    },
    featuredEventsSection: {
      backgroundColor: '#f5f7fa',
      padding: '64px 0'
    },
    eventPaper: {
      padding: 24,
      height: '100%',
      borderRadius: 14,
      boxShadow: '0 2px 16px 0 rgba(33,150,243,0.07)',
      transition: 'transform 0.13s, box-shadow 0.13s',
      fontFamily: 'Inter, Arial, sans-serif',
      position: 'relative',
      overflow: 'hidden',
      background: '#fff',
      margin: '0 0 24px 0'
    },
    eventPaperHover: {
      transform: 'translateY(-4px) scale(1.02)',
      boxShadow: '0 6px 32px 0 rgba(33,150,243,0.13)'
    },
    eventTitle: {
      fontWeight: 700,
      fontSize: '1.18rem',
      marginBottom: 8,
      fontFamily: 'Inter, Arial, sans-serif'
    },
    eventMeta: {
      color: '#607d8b',
      fontSize: '0.98rem',
      marginBottom: 4,
      fontFamily: 'Inter, Arial, sans-serif'
    },
    eventButton: {
      marginTop: 12,
      fontWeight: 600,
      borderRadius: 8,
      fontFamily: 'Inter, Arial, sans-serif',
      border: '1px solid #1976d2',
      background: '#fff',
      color: '#1976d2',
      padding: '8px 20px',
      cursor: 'pointer'
    },
    viewAllButton: {
      padding: '12px 48px',
      fontWeight: 700,
      fontSize: '1.1rem',
      borderRadius: 10,
      marginTop: 24,
      fontFamily: 'Inter, Arial, sans-serif',
      border: 'none',
      background: '#1976d2',
      color: '#fff',
      cursor: 'pointer'
    },
    ctaSection: {
      padding: '80px 0',
      textAlign: 'center',
      maxWidth: 1200,
      marginLeft: 'auto',
      marginRight: 'auto'
    },
    ctaTitle: {
      fontWeight: 700,
      fontSize: '2.1rem',
      marginBottom: 12,
      fontFamily: 'Inter, Arial, sans-serif'
    },
    ctaDesc: {
      marginBottom: 32,
      maxWidth: 700,
      marginLeft: 'auto',
      marginRight: 'auto',
      color: '#444',
      fontSize: '1.08rem',
      fontFamily: 'Inter, Arial, sans-serif'
    },
    ctaButton: {
      padding: '16px 48px',
      fontWeight: 700,
      fontSize: '1.15rem',
      borderRadius: 12,
      fontFamily: 'Inter, Arial, sans-serif',
      border: 'none',
      background: '#1976d2',
      color: '#fff',
      cursor: 'pointer'
    }
  };

  // For hover effects on Paper, use local state for hovered index
  const [featureHover, setFeatureHover] = useState(-1);
  const [eventHover, setEventHover] = useState(-1);

  // Responsive grid helpers
  const getGridStyle = (columns = 3, gap = 32) => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
    gap: gap,
    width: '100%',
    margin: 0
  });

  // Responsive breakpoints for grid
  const isMobile = window.innerWidth < 900;

  return (
    <div style={{ backgroundColor: '#f9fbfd', fontFamily: 'Inter, Arial, sans-serif' }}>
      {/* Internal CSS for animation and button hover */}
      <style>
        {`
          @keyframes popIn {
            0% { transform: scale(0.7); opacity: 0; }
            60% { transform: scale(1.15); opacity: 1; }
            100% { transform: scale(1); }
          }
          .home-hero-btn:hover {
            background: linear-gradient(90deg, #42a5f5 0%, #1976d2 100%) !important;
            box-shadow: 0 8px 32px 0 rgba(33,150,243,0.22) !important;
            transform: translateY(-2px) scale(1.04) !important;
          }
          .home-hero-btn-outlined:hover {
            background: #fff !important;
            color: #1976d2 !important;
            border-color: #1976d2 !important;
            box-shadow: 0 4px 16px 0 rgba(33,150,243,0.12) !important;
            transform: translateY(-2px) scale(1.04) !important;
          }
          .feature-paper:hover {
            transform: translateY(-6px) scale(1.03) !important;
            box-shadow: 0 8px 40px 0 rgba(33,150,243,0.16) !important;
          }
          .event-paper:hover {
            transform: translateY(-4px) scale(1.02) !important;
            box-shadow: 0 6px 32px 0 rgba(33,150,243,0.13) !important;
          }
          .view-all-btn:hover, .cta-btn:hover {
            background: linear-gradient(90deg, #42a5f5 0%, #1976d2 100%) !important;
            box-shadow: 0 8px 32px 0 rgba(33,150,243,0.22) !important;
            transform: translateY(-2px) scale(1.04) !important;
          }
          @media (max-width: 900px) {
            .home-grid-3 {
              grid-template-columns: 1fr !important;
            }
          }
        `}
      </style>
      {/* Hero Section */}
      <div style={styles.hero}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <h1 style={styles.heroTitle}>
            Discover Amazing Events
          </h1>
          <div style={styles.heroSubtitle}>
            Find, create, and manage events from tech conferences to music festivals
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
            <Link to="/events" style={{ textDecoration: 'none' }}>
              <button
                style={styles.heroButton}
                className="home-hero-btn"
                type="button"
              >
                Browse Events
              </button>
            </Link>
            {!authenticated && (
              <Link to="/register" style={{ textDecoration: 'none' }}>
                <button
                  style={styles.heroButtonOutlined}
                  className="home-hero-btn-outlined"
                  type="button"
                >
                  Get Started
                </button>
              </Link>
            )}
          </div>
        </div>
        {/* Decorative SVG wave */}
        <svg
          width="100%"
          height="80"
          viewBox="0 0 500 80"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            width: '100%',
            height: 80,
            zIndex: 1,
            pointerEvents: 'none'
          }}
        >
          <path d="M0,40 Q125,80 250,40 T500,40 V80 H0 Z" fill="#fff" fillOpacity="0.08" />
          <path d="M0,60 Q125,20 250,60 T500,60 V80 H0 Z" fill="#fff" fillOpacity="0.12" />
        </svg>
      </div>

      {/* Features Section */}
      <div style={styles.featuresSection}>
        <h2 style={{ fontWeight: 700, textAlign: 'center', fontFamily: 'Inter, Arial, sans-serif', marginBottom: 32 }}>
          Why Choose EventHub?
        </h2>
        <div
          className="home-grid-3"
          style={getGridStyle(isMobile ? 1 : 3, 32)}
        >
          {[
            {
              icon: <EventIcon style={styles.featureIcon} />,
              title: "Discover",
              desc: "Explore thousands of events across various categories including technology, music, sports, and more. Our advanced filters help you find exactly what you're looking for."
            },
            {
              icon: <PeopleIcon style={styles.featureIcon} />,
              title: "Connect",
              desc: "Network with like-minded individuals, engage with event organizers, and join communities that share your interests."
            },
            {
              icon: <CreateIcon style={styles.featureIcon} />,
              title: "Create",
              desc: "For organizers, our platform provides powerful tools to create, manage, and promote your events with ease."
            }
          ].map((feature, idx) => (
            <div
              key={feature.title}
              style={{
                ...styles.featurePaper,
                ...(featureHover === idx ? styles.featurePaperHover : {})
              }}
              className="feature-paper"
              onMouseEnter={() => setFeatureHover(idx)}
              onMouseLeave={() => setFeatureHover(-1)}
            >
              {feature.icon}
              <div style={styles.featureTitle}>{feature.title}</div>
              <div style={styles.featureDesc}>{feature.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Events Section */}
      <div style={styles.featuredEventsSection}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <h2 style={{ fontWeight: 700, textAlign: 'center', fontFamily: 'Inter, Arial, sans-serif', marginBottom: 32 }}>
            Featured Events
          </h2>
          <div
            className="home-grid-3"
            style={getGridStyle(isMobile ? 1 : 3, 32)}
          >
            {featuredEvents.map((event, idx) => (
              <div
                key={event.id}
                style={{
                  ...styles.eventPaper,
                  ...(eventHover === idx ? styles.eventPaperHover : {})
                }}
                className="event-paper"
                onMouseEnter={() => setEventHover(idx)}
                onMouseLeave={() => setEventHover(-1)}
              >
                <div style={styles.eventTitle}>
                  {event.title}
                </div>
                <div style={styles.eventMeta}>
                  <strong>Date:</strong> {event.date}
                </div>
                <div style={styles.eventMeta}>
                  <strong>Location:</strong> {event.location}
                </div>
                <div style={styles.eventMeta}>
                  <strong>Category:</strong> {event.category}
                </div>
                <Link to={`/events/${event.id}`} style={{ textDecoration: 'none' }}>
                  <button
                    style={styles.eventButton}
                    type="button"
                  >
                    View Details
                  </button>
                </Link>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link to="/events" style={{ textDecoration: 'none' }}>
              <button
                style={styles.viewAllButton}
                className="view-all-btn"
                type="button"
              >
                View All Events
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div style={styles.ctaSection}>
        <div style={styles.ctaTitle}>
          Ready to Find Your Next Experience?
        </div>
        <div style={styles.ctaDesc}>
          Join thousands of attendees and organizers who are already using EventHub to discover and create amazing events.
        </div>
        <Link to={authenticated ? "/events/create" : "/register"} style={{ textDecoration: 'none' }}>
          <button
            style={styles.ctaButton}
            className="cta-btn"
            type="button"
          >
            {authenticated ? "Create an Event" : "Get Started Now"}
          </button>
        </Link>
      </div>
    </div>
  );
};

export default HomePage;