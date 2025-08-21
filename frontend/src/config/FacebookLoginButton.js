import { useAuth } from '../context/AuthContext';

const facebookBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 56,
  height: 56,
  borderRadius: '50%',
  cursor: 'pointer',
  outline: 'none',
  userSelect: 'none',
  color: '#fff',
};

const FacebookLoginButton = () => {
  const { facebookSignIn } = useAuth();
  let btnRef = null;

  const handleMouseOver = e => {
    Object.assign(e.currentTarget.style, facebookBtnHoverStyle);
  };

  const handleMouseOut = e => {
    Object.assign(e.currentTarget.style, facebookBtnStyle);
  };

  return (
    <span
      ref={ref => (btnRef = ref)}
      onClick={facebookSignIn}
      aria-label="Sign in with Facebook"
      title="Sign in with Facebook"
      tabIndex={0}
      role="button"
      style={facebookBtnStyle}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          facebookSignIn();
        }
      }}
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
        role="img"
      >
        <title>Facebook</title>
        <path
          d="M16.67 12.01h-2.02v6.01h-2.49v-6.01H10.3V9.98h1.85V8.77c0-1.53.91-2.37 2.3-2.37.67 0 1.37.12 1.37.12v1.5h-.77c-.76 0-.99.47-.99.95v1.01h2.13l-.34 2.03z"
          fill="#4267B2"
        />
      </svg>
    </span>
  );
};

export default FacebookLoginButton; 