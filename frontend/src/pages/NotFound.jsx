import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import React from 'react';
import { Link } from 'react-router-dom';

const styles = {
  container: {
    maxWidth: 520,
    margin: '60px auto',
    padding: 0,
    borderRadius: 24,
    boxShadow: '0 8px 40px 0 rgba(255,82,82,0.12)',
    background: 'linear-gradient(135deg, #fff 60%, #ffeaea 100%)',
    position: 'relative',
    overflow: 'hidden',
  },
  box: {
    textAlign: 'center',
    padding: '56px 32px 48px 32px',
    position: 'relative',
    zIndex: 2,
  },
  iconWrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  icon: {
    fontSize: 110,
    color: '#ff1744',
    marginBottom: 0,
    animation: 'shake 0.6s',
    filter: 'drop-shadow(0 4px 24px #ff174455)',
  },
  code: {
    fontWeight: 900,
    color: '#ff1744',
    fontSize: 72,
    marginBottom: 8,
    letterSpacing: 2,
    fontFamily: 'Inter, Arial, sans-serif',
    textShadow: '0 2px 12px #ff174433',
  },
  title: {
    fontWeight: 700,
    fontSize: 28,
    marginBottom: 10,
    color: '#2d3748',
    fontFamily: 'Inter, Arial, sans-serif',
  },
  message: {
    fontSize: 17,
    color: '#6b7280',
    marginBottom: 32,
    lineHeight: 1.6,
    fontFamily: 'Inter, Arial, sans-serif',
  },
  button: {
    display: 'inline-block',
    padding: '12px 36px',
    fontWeight: 700,
    fontSize: 17,
    borderRadius: 8,
    background: 'linear-gradient(90deg, #ff5252 0%, #ff1744 100%)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 4px 16px 0 rgba(255,23,68,0.18)',
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'background 0.2s, box-shadow 0.2s',
    marginTop: 8,
    letterSpacing: 0.5,
  },
  wave: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: '100%',
    height: 80,
    zIndex: 1,
    pointerEvents: 'none',
  }
};

const NotFound = () => {
  return (
    <div style={styles.container}>
      <div style={styles.box}>
        <div style={styles.iconWrapper}>
          <ErrorOutlineIcon style={styles.icon} />
        </div>
        <div style={styles.code}>404</div>
        <div style={styles.title}>Oops! Page Not Found</div>
        <div style={styles.message}>
          Sorry, the page you’re looking for doesn’t exist or has been moved.<br />
          Please check the URL or return to the homepage.
        </div>
        <Link to="/" style={styles.button}>
          Go to Homepage
        </Link>
      </div>
      {/* Decorative SVG wave for enhancement */}
      <svg style={styles.wave} viewBox="0 0 500 80" preserveAspectRatio="none">
        <path d="M0,40 Q125,80 250,40 T500,40 V80 H0 Z" fill="#ff1744" fillOpacity="0.08" />
        <path d="M0,60 Q125,20 250,60 T500,60 V80 H0 Z" fill="#ff1744" fillOpacity="0.12" />
      </svg>
      {/* Internal CSS for shake animation */}
      <style>
        {`
          @keyframes shake {
            0% { transform: translateX(0); }
            20% { transform: translateX(-8px); }
            40% { transform: translateX(8px); }
            60% { transform: translateX(-8px); }
            80% { transform: translateX(8px); }
            100% { transform: translateX(0); }
          }
        `}
      </style>
    </div>
  );
};

export default NotFound;