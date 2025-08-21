import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import React from 'react';
import { Link } from 'react-router-dom';

const styles = {
  container: {
    maxWidth: 520,
    margin: '60px auto',
    padding: 0,
    borderRadius: 24,
    boxShadow: '0 8px 40px 0 rgba(255,193,7,0.14)',
    background: 'linear-gradient(135deg, #fffbe6 60%, #fff3cd 100%)',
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
    color: '#ffb300',
    marginBottom: 0,
    animation: 'shake 0.6s',
    filter: 'drop-shadow(0 4px 24px #ffb30055)',
  },
  code: {
    fontWeight: 900,
    color: '#ffb300',
    fontSize: 72,
    marginBottom: 8,
    letterSpacing: 2,
    fontFamily: 'Inter, Arial, sans-serif',
    textShadow: '0 2px 12px #ffb30033',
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
    background: 'linear-gradient(90deg, #ffe082 0%, #ffb300 100%)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 2px 8px 0 rgba(255,193,7,0.12)',
    textDecoration: 'none',
    marginRight: 16,
    transition: 'background 0.2s, box-shadow 0.2s, transform 0.1s',
    cursor: 'pointer',
  },
  buttonOutlined: {
    display: 'inline-block',
    padding: '12px 36px',
    fontWeight: 700,
    fontSize: 17,
    borderRadius: 8,
    background: '#fff',
    color: '#ffb300',
    border: '2px solid #ffb300',
    boxShadow: '0 2px 8px 0 rgba(255,193,7,0.08)',
    textDecoration: 'none',
    transition: 'background 0.2s, color 0.2s, box-shadow 0.2s, transform 0.1s',
    cursor: 'pointer',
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

const Unauthorized = () => {
  return (
    <div style={styles.container}>
      <div style={styles.box}>
        <div style={styles.iconWrapper}>
          <WarningAmberIcon style={styles.icon} />
        </div>
        <div style={styles.code}>403</div>
        <div style={styles.title}>Unauthorized Access</div>
        <div style={styles.message}>
          You don&apos;t have permission to access this page.<br />
          Please login or return to the homepage.
        </div>
        <Link to="/" style={styles.button}>
          Go to Homepage
        </Link>
        <Link to="/login" style={styles.buttonOutlined}>
          Login
        </Link>
      </div>
      {/* Decorative SVG wave for enhancement */}
      <svg style={styles.wave} viewBox="0 0 500 80" preserveAspectRatio="none">
        <path d="M0,40 Q125,80 250,40 T500,40 V80 H0 Z" fill="#ffb300" fillOpacity="0.08" />
        <path d="M0,60 Q125,20 250,60 T500,60 V80 H0 Z" fill="#ffb300" fillOpacity="0.12" />
      </svg>
      {/* Internal CSS for shake animation and button hover */}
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
          a[style*="background: linear-gradient"] {
            transition: background 0.2s, box-shadow 0.2s, transform 0.1s;
          }
          a[style*="background: linear-gradient"]:hover {
            background: linear-gradient(90deg, #ffd54f 0%, #ffa000 100%);
            box-shadow: 0 4px 16px 0 rgba(255,193,7,0.18);
            transform: translateY(-2px) scale(1.03);
          }
          a[style*="background: #fff"]:hover {
            background: #fffde7;
            color: #ffa000;
            border-color: #ffa000;
            box-shadow: 0 4px 16px 0 rgba(255,193,7,0.12);
            transform: translateY(-2px) scale(1.03);
          }
        `}
      </style>
    </div>
  );
};

export default Unauthorized;