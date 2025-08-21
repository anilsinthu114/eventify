import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/auth';
import SocialAuth from './SocialAuth';

const styles = {
  container: {
    maxWidth: 340,
    margin: '40px auto',
    padding: '2.2rem 1.5rem 1.5rem 1.5rem',
    borderRadius: 18,
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
    background: 'rgba(255,255,255,0.98)',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: 'Inter, Arial, sans-serif'
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  title: {
    background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontWeight: 800,
    letterSpacing: 1,
    marginBottom: 4,
    fontSize: 32,
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: 18,
    color: '#555',
    fontSize: 18,
    fontWeight: 500,
    textAlign: 'center',
  },
  error: {
    display: 'inline-block',
    marginBottom: 8,
    background: 'rgba(255,0,0,0.07)',
    borderRadius: 6,
    padding: '3px 8px',
    fontWeight: 250,
    fontSize: 13,
    border: '1px solid #ff1744',
    color: '#b71c1c',
    textAlign: 'center',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    marginBottom: 6,
  },
  label: {
    fontWeight: 600,
    marginBottom: 2,
    color: '#1976d2',
    fontSize: 15,
  },
  input: {
    padding: '9px 11px',
    borderRadius: 6,
    border: '1px solid #bdbdbd',
    fontSize: 16,
    outline: 'none',
    background: 'rgba(245,245,255,0.7)',
    transition: 'border 0.2s',
    marginBottom: 0,
  },
  inputError: {
    border: '1.5px solid #ff1744',
  },
  showPasswordBtn: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#1976d2',
    fontSize: 16,
    padding: 0,
  },
  forgot: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: 3,
    marginBottom: 3,
  },
  forgotLink: {
    textDecoration: 'none',
    color: '#1976d2',
    fontWeight: 600,
    fontSize: 14,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
  },
  rememberMeWrapper: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 4,
    marginTop: 2,
    gap: 6,
    fontSize: 14,
    color: '#555',
    userSelect: 'none',
  },
  rememberMeCheckbox: {
    accentColor: '#1976d2',
    width: 16,
    height: 16,
    marginRight: 6,
    cursor: 'pointer',
  },
  loginBtn: {
    width: '100%',
    background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
    color: '#fff',
    fontWeight: 700,
    fontSize: 18,
    border: 'none',
    borderRadius: 8,
    padding: '12px 0',
    marginTop: 12,
    cursor: 'pointer',
    boxShadow: '0 2px 8px 0 rgba(25, 118, 210, 0.10)',
    transition: 'background 0.2s',
  },
  loginBtnDisabled: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },
  divider: {
    margin: '10px 0 8px 0',
    textAlign: 'center',
    color: '#888',
    fontWeight: 600,
    letterSpacing: 1,
    position: 'relative',
  },
  dividerLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    width: '100%',
    height: 1,
    background: '#e0e0e0',
    zIndex: 0,
  },
  dividerText: {
    position: 'relative',
    background: 'rgba(255,255,255,0.97)',
    padding: '0 12px',
    zIndex: 1,
  },
  socialSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    margin: '0 0 2px 0',
    alignItems: 'center',
  },
  socialLabel: {
    color: '#888',
    fontWeight: 500,
    fontSize: 15,
    marginBottom: 2,
    textAlign: 'center',
    letterSpacing: 0.2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    gap: 8,
  },
  registerText: {
    marginTop: 18,
    textAlign: 'center',
    fontSize: 16,
    color: '#333',
  },
  registerBtn: {
    textTransform: 'none',
    fontWeight: 700,
    color: '#1976d2',
    marginLeft: 4,
    fontSize: 16,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
  },
  spinner: {
    display: 'inline-block',
    width: 20,
    height: 20,
    border: '2.5px solid #fff',
    borderTop: '2.5px solid #1976d2',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginRight: 8,
    verticalAlign: 'middle',
  },
  '@keyframes spin': {
    to: { transform: 'rotate(360deg)' },
  },
  passwordFieldWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
};

function Spinner() {
  return (
    <span style={styles.spinner} aria-label="Loading" />
  );
}

function validateUsername(username) {

  if (!username) return "Username is required.";
  if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) {
    return "Username must be 3-32 characters and contain only letters, numbers, or underscores.";
  }
  return "";
}

function validatePassword(password) {
  if (!password) return "Password is required.";
  if (password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  // if (!/[0-9]/.test(password)) {
  //   return "Password must contain at least one number.";
  // }
  // if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/`~+=]/.test(password)) {
  //   return "Password must contain at least one special character.";
  // }
  return "";
}

const LoginForm = ({ switchToRegister }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [rememberMe, setRememberMe] = useState(() => {
    const stored = localStorage.getItem('rememberMe');
    return stored === 'true';
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({
    username: '',
    password: '',
  });
  const { handleAuthSuccess } = useAuth();
  const navigate = useNavigate();

  const isSubmitting = useRef(false);

  useEffect(() => {
    if (rememberMe) {
      const savedUsername = localStorage.getItem('rememberedUsername');
      if (savedUsername) {
        setFormData((prev) => ({
          ...prev,
          username: savedUsername,
        }));
      }
    }
  }, [rememberMe]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'username' ? value.toLowerCase() : value,
    }));

    // Validate on change
    if (name === 'username') {
      setFieldErrors((prev) => ({
        ...prev,
        username: validateUsername(value.toLowerCase()),
      }));
    }
    if (name === 'password') {
      setFieldErrors((prev) => ({
        ...prev,
        password: validatePassword(value),
      }));
    }
  };

  const handleRememberMeChange = (e) => {
    setRememberMe(e.target.checked);
    localStorage.setItem('rememberMe', e.target.checked);
    if (!e.target.checked) {
      localStorage.removeItem('rememberedUsername');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting.current || isLoading) {
      return;
    }

    // Validate before submit
    const usernameError = validateUsername(formData.username);
    const passwordError = validatePassword(formData.password);

    setFieldErrors({
      username: usernameError,
      password: passwordError,
    });

    if (usernameError || passwordError) {
      setError(usernameError || passwordError);
      return;
    }

    isSubmitting.current = true;
    setIsLoading(true);
    setError('');
    try {
      const response = await authService.login(
        formData.username,
        formData.password
      );
      const { data } = response;
      if (data) {
        if (data.token) {
          if (rememberMe) {
            localStorage.setItem('token', data.token);
          } else {
            sessionStorage.setItem('token', data.token);
          }
        }
        if (data.user) {
          if (rememberMe) {
            localStorage.setItem('user', JSON.stringify(data.user));
          } else {
            sessionStorage.setItem('user', JSON.stringify(data.user));
          }
        }
        if (rememberMe) {
          localStorage.setItem('rememberedUsername', formData.username);
        }
      }
      handleAuthSuccess(data);
      navigate('/events');
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Login failed. Please try again.'
      );
    } finally {
      setIsLoading(false);
      isSubmitting.current = false;
    }
  };

  return (
    <>
      <style>
        {`
          @keyframes spin { to { transform: rotate(360deg); } }
          input:focus { border-color: #1976d2 !important; }
          button:focus { outline: 2px solid #1976d2; }
        `}
      </style>
      <form onSubmit={handleSubmit} style={styles.form} autoComplete="on" noValidate>
        <div style={styles.title}>Welcome Back</div>
        <span style={styles.socialLabel}>
          Sign in with
          <span style={{ marginLeft: 8 }}>
            <SocialAuth />
          </span>
        </span>
        {error && (
          <span style={styles.error}>
            {error}
          </span>
        )}

        <div style={styles.inputGroup}>
          <label htmlFor="login-username" style={styles.label}>
            Username
          </label>
          <input
            id="login-username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            required
            style={{
              ...styles.input,
              ...(fieldErrors.username ? styles.inputError : {}),
            }}
            autoComplete="username"
            placeholder="Enter your username"
            aria-invalid={!!fieldErrors.username}
            aria-describedby={fieldErrors.username ? "login-username-error" : undefined}
          />
          {fieldErrors.username && (
            <span
              id="login-username-error"
              style={{ color: '#b71c1c', fontSize: 13, marginTop: 2 }}
              role="alert"
            >
              {fieldErrors.username}
            </span>
          )}
        </div>

        <div style={styles.inputGroup}>
          <label htmlFor="login-password" style={styles.label}>
            Password
          </label>
          <div style={styles.passwordFieldWrapper}>
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              required
              style={{
                ...styles.input,
                ...(fieldErrors.password ? styles.inputError : {}),
              }}
              autoComplete="current-password"
              placeholder="Enter your password"
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((show) => !show)}
              style={styles.showPasswordBtn}
              tabIndex={0}
            >
              {showPassword ? (
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
                  <path stroke="#1976d2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M17.94 17.94A10.06 10.06 0 0 1 12 19c-5 0-9.27-3.11-11-7.5a11.6 11.6 0 0 1 3.06-4.36M6.06 6.06A10.06 10.06 0 0 1 12 5c5 0 9.27 3.11 11 7.5a11.6 11.6 0 0 1-3.06 4.36M1 1l22 22" />
                </svg>
              ) : (
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
                  <ellipse cx="12" cy="12" rx="10" ry="7.5" stroke="#1976d2" strokeWidth="2"/>
                  <circle cx="12" cy="12" r="3" stroke="#1976d2" strokeWidth="2"/>
                </svg>
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <span
              id="login-password-error"
              style={{ color: '#b71c1c', fontSize: 13, marginTop: 2 }}
              role="alert"
            >
              {fieldErrors.password}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
          <label style={styles.rememberMeWrapper}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={handleRememberMeChange}
              style={styles.rememberMeCheckbox}
              id="remember-me"
            />
            Remember me
          </label>
          <Link to="/forgot-password" style={styles.forgotLink}>
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          style={{
            ...styles.loginBtn,
            ...(isLoading ? styles.loginBtnDisabled : {}),
          }}
          disabled={isLoading}
        >
          {isLoading && <Spinner />}
          {isLoading ? 'Logging in...' : 'Login'}
        </button>

        {/* Register text and button, enhanced without extra div */}
        <span style={styles.registerText}>
          Don't have an account?
          <button
            type="button"
            onClick={switchToRegister}
            style={styles.registerBtn}
          >
            Register
          </button>
        </span>
      </form>
    </>
  );
};

export default LoginForm;