import { useAuth } from '../context/AuthContext';

const GoogleLoginButton = () => {
  const { googleSignIn } = useAuth();

  return (
    <span
      onClick={googleSignIn}
      aria-label="Sign in with Google"
      title="Sign in with Google"
      tabIndex={0}
      role="button"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderRadius: '50%',
        cursor: 'pointer',
        transition: 'transform 0.1s',
        outline: 'none',
        border: 'none',
        userSelect: 'none',
      }}
      onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.08)')}
      onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          googleSignIn();
        }
      }}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
        role="img"
      >
        <title>Google</title>
        <g>
          <path fill="#4285F4" d="M21.6 12.227c0-.638-.057-1.252-.163-1.84H12v3.481h5.37a4.594 4.594 0 01-1.99 3.014v2.497h3.22c1.89-1.74 2.98-4.303 2.98-7.152z"/>
          <path fill="#34A853" d="M12 22c2.7 0 4.97-.89 6.63-2.42l-3.22-2.497c-.89.6-2.03.96-3.41.96-2.62 0-4.84-1.77-5.63-4.15H3.04v2.61A9.997 9.997 0 0012 22z"/>
          <path fill="#FBBC05" d="M6.37 13.893a5.996 5.996 0 010-3.786V7.497H3.04a9.997 9.997 0 000 8.99l3.33-2.594z"/>
          <path fill="#EA4335" d="M12 6.58c1.47 0 2.79.507 3.83 1.5l2.87-2.87C16.97 3.89 14.7 3 12 3A9.997 9.997 0 003.04 7.497l3.33 2.61C7.16 8.35 9.38 6.58 12 6.58z"/>
        </g>
      </svg>
    </span>
  );
};

export default GoogleLoginButton;