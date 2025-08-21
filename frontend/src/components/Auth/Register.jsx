import { useEffect, useRef, useState } from 'react';
import authService from '../../services/auth.js';

// SVG icons for input adornments
const PersonIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" style={{ marginRight: 8, color: '#1976d2' }}>
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
    <path d="M4 20c0-2.21 3.58-4 8-4s8 1.79 8 4" stroke="currentColor" strokeWidth="2" />
  </svg>
);
const EmailIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" style={{ marginRight: 8, color: '#1976d2' }}>
    <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
    <path d="M3 7l9 6 9-6" stroke="currentColor" strokeWidth="2" />
  </svg>
);
const LockIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" style={{ marginRight: 8, color: '#1976d2' }}>
    <rect x="5" y="11" width="14" height="8" rx="2" stroke="currentColor" strokeWidth="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2" />
  </svg>
);
const PhoneIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" style={{ marginRight: 8, color: '#1976d2' }}>
    <path d="M6.62 10.79a15.053 15.053 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.07 21 3 13.93 3 5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.2 2.2z" stroke="currentColor" strokeWidth="2" />
  </svg>
);
const AddressIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" style={{ marginRight: 8, color: '#1976d2' }}>
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const styles = {
  outerWrapper: {
    minHeight: '100vh',
    width: '100vw',
    background: 'linear-gradient(120deg, #e3f2fd 0%, #bbdefb 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'auto',
    padding: 0,
    margin: 0,
  },
  formWrapper: {
    width: '100%',
    maxWidth: 440,
    margin: '0 auto',
    padding: '2.5rem 2rem 2rem 2rem',
    borderRadius: 22,
    position: 'relative',
    overflow: 'hidden',
    fontFamily: 'Inter, Arial, sans-serif',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    minHeight: '80vh',
    transition: 'box-shadow 0.2s',
  },
  title: {
    background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontWeight: 800,
    letterSpacing: 1,
    marginBottom: 8,
    fontSize: 32,
    textAlign: 'center',
    lineHeight: 1.1,
  },
  subtitle: {
    marginBottom: 24,
    color: '#555',
    fontSize: 18,
    fontWeight: 300,
    textAlign: 'center',
    lineHeight: 1.2,
  },
  error: {
    marginBottom: 16,
    background: 'rgba(255,0,0,0.07)',
    borderRadius: 8,
    padding: '8px 16px',
    fontWeight: 600,
    fontSize: 15,
    border: '1px solid #ff1744',
    color: '#b71c1c',
    textAlign: 'center',
    animation: 'fadeIn 0.3s',
  },
  success: {
    marginBottom: 16,
    background: 'rgba(56, 142, 60, 0.07)',
    borderRadius: 8,
    padding: '8px 16px',
    fontWeight: 250,
    fontSize: 13,
    border: '1px solid #388e3c',
    color: '#388e3c',
    textAlign: 'center',
    animation: 'fadeIn 0.3s',
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    marginBottom: 8,
    position: 'relative',
    minWidth: 0,
    flex: 1,
  },
  label: {
    fontWeight: 300,
    marginBottom: 2,
    color: '#1976d2',
    fontSize: 12,
    letterSpacing: 0.2,
  },
  inputWrapper: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    background: 'rgba(245,245,255,0.7)',
    borderRadius: 7,
    border: '1.5px solid #bdbdbd',
    padding: '0 10px',
    transition: 'border 0.2s, box-shadow 0.2s',
    minHeight: 40,
    boxSizing: 'border-box',
  },
  input: {
    flex: 1,
    padding: '12px 8px',
    border: 'none',
    outline: 'none',
    fontSize: 12,
    background: 'transparent',
    color: '#222',
    borderRadius: 6,
    minWidth: 0,
    fontFamily: 'inherit',
  },
  inputError: {
    border: '1.5px solid #ff1744',
    background: 'rgba(255,0,0,0.04)',
    boxShadow: '0 0 0 2px rgba(255,23,68,0.08)',
  },
  radioGroup: {
    display: 'flex',
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginBottom: 4,
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'center',
    fontWeight: 300,
    fontSize: 14,
    color: '#1976d2',
    cursor: 'pointer',
    gap: 6,
    userSelect: 'none',
    padding: '2px 6px',
    borderRadius: 4,
    transition: 'background 0.2s',
  },
  radio: {
    accentColor: '#1976d2',
    width: 18,
    height: 18,
    marginRight: 4,
  },
  helperText: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
    marginLeft: 2,
    marginBottom: 8,
  },
  fieldError: {
    color: '#b71c1c',
    fontSize: 13,
    marginTop: 2,
    marginLeft: 2,
    marginBottom: 2,
    textAlign: 'left',
    animation: 'fadeIn 0.2s',
  },
  submitBtn: {
    width: '100%',
    background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
    color: '#fff',
    fontWeight: 700,
    fontSize: 17,
    border: 'none',
    borderRadius: 8,
    padding: '14px 0',
    marginTop: 12,
    cursor: 'pointer',
    transition: 'background 0.2s, box-shadow 0.2s',
    boxShadow: '0 2px 8px 0 rgba(25, 118, 210, 0.10)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    letterSpacing: 0.2,
  },
  submitBtnDisabled: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },
  switchText: {
    marginTop: 28,
    textAlign: 'center',
    fontSize: 12,
    color: '#444',
    fontWeight: 400,
    letterSpacing: 0.1,
  },
  switchBtn: {
    background: 'none',
    border: 'none',
    color: '#1976d2',
    fontWeight: 700,
    fontSize: 16,
    cursor: 'pointer',
    textDecoration: 'underline',
    marginLeft: 4,
    padding: 0,
    textTransform: 'none',
    transition: 'color 0.2s',
  },
  spinner: {
    width: 20,
    height: 20,
    border: '3px solid #fff',
    borderTop: '3px solid #1976d2',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  '@keyframes spin': {
    to: { transform: 'rotate(360deg)' }
  },
  rowGroup: {
    display: 'flex',
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  rowItem: {
    flex: 1,
    minWidth: 0,
  },
  roleRowGroup: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    width: '100%',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  roleRadioCol: {
    display: 'flex',
    flexDirection: 'row',
    gap: 8,
    flex: 1,
    minWidth: 0,
  }
};

// Validation functions
function validateUsername(username) {
  if (!username) return "Username is required.";
  if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) {
    return "Username must be 3-32 characters and contain only letters, numbers, or underscores.";
  }
  return "";
}

function validateEmail(email) {
  if (!email) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Please enter a valid email address.";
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
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }
  if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/`~+=]/.test(password)) {
    return "Password must contain at least one special character.";
  }
  return "";
}

function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return "Please confirm your password.";
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }
  return "";
}

function validateFullName(fullname) {
  if (!fullname) return "Full name is required.";
  if (fullname.length < 2) return "Full name must be at least 2 characters.";
  return "";
}

function validatePhone(phone) {
  if (!phone) return "Phone is required.";
  if (!/^[\d\s\-\+\(\)]{7,20}$/.test(phone)) {
    return "Please enter a valid phone number.";
  }
  return "";
}

function validateAddress(address) {
  if (!address) return "Address is required.";
  if (address.length < 5) return "Address must be at least 5 characters.";
  return "";
}

// Spinner component
function Spinner() {
  return (
    <span style={styles.spinner} />
  );
}

const RegisterForm = ({ switchToLogin }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullname: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({
    fullname: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // Username existence state
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameExists, setUsernameExists] = useState(false);

  // Add keyframes for spinner and fadeIn on mount
  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (!document.getElementById('register-keyframes')) {
        const style = document.createElement('style');
        style.id = 'register-keyframes';
        style.innerHTML = `
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        `;
        document.head.appendChild(style);
      }
    }
  }, []);

  // Focus management for better UX
  const inputRefs = useRef({});
  const setInputRef = (name) => (el) => { if (el) inputRefs.current[name] = el; };

  // Show/hide password UX
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Debounce timer for username check
  const usernameCheckTimeout = useRef(null);

  // Username existence check function
  const checkUsernameExists = async (username) => {
    if (!username || validateUsername(username)) {
      setUsernameExists(false);
      setUsernameChecking(false);
      return;
    }
    setUsernameChecking(true);
    try {
      // Assume authService.hasUsername(username) returns true if exists, false if not
      const exists = await authService.hasUsername(username);
      setUsernameExists(exists);
      setUsernameChecking(false);
      setFieldErrors(prev => ({
        ...prev,
        username: exists ? "Username already exists." : ""
      }));
    } catch (err) {
      setUsernameChecking(false);
      // Optionally set error
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Validate on change for better UX
    let errorMsg = '';
    if (name === 'fullname') errorMsg = validateFullName(value);
    if (name === 'username') errorMsg = validateUsername(value);
    if (name === 'email') errorMsg = validateEmail(value);
    if (name === 'password') errorMsg = validatePassword(value);
    if (name === 'confirmPassword') errorMsg = validateConfirmPassword(formData.password, value);

    setFieldErrors(prev => ({
      ...prev,
      [name]: errorMsg
    }));

    // If password changes, revalidate confirmPassword
    if (name === 'password' && formData.confirmPassword) {
      setFieldErrors(prev => ({
        ...prev,
        confirmPassword: validateConfirmPassword(value, formData.confirmPassword)
      }));
    }

    // Username existence check (debounced)
    if (name === 'username') {
      setUsernameExists(false);
      setUsernameChecking(false);
      if (usernameCheckTimeout.current) clearTimeout(usernameCheckTimeout.current);
      usernameCheckTimeout.current = setTimeout(() => {
        checkUsernameExists(value);
      }, 500);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    // Validate all fields before submit
    const fullnameError = validateFullName(formData.fullname);
    const usernameError = validateUsername(formData.username);
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);
    const confirmPasswordError = validateConfirmPassword(formData.password, formData.confirmPassword);

    setFieldErrors({
      fullname: fullnameError,
      username: usernameError,
      email: emailError,
      password: passwordError,
      confirmPassword: confirmPasswordError,
    });

    // Check username existence before submit
    if (!usernameError) {
      setUsernameChecking(true);
      try {
        const exists = await authService.hasUsername(formData.username);
        setUsernameExists(exists);
        setUsernameChecking(false);
        if (exists) {
          setFieldErrors(prev => ({
            ...prev,
            username: "Username already exists."
          }));
        }
      } catch (err) {
        setUsernameChecking(false);
      }
    }

    // Focus first error field for accessibility
    if (
      fullnameError ||
      usernameError ||
      usernameExists ||
      emailError ||
      passwordError ||
      confirmPasswordError
    ) {
      setIsLoading(false);
      setError(
        fullnameError ||
        usernameError ||
        (usernameExists ? "Username already exists." : "") ||
        emailError ||
        passwordError ||
        confirmPasswordError
      );
      // Focus the first error field
      setTimeout(() => {
        if (fullnameError && inputRefs.current.fullname) inputRefs.current.fullname.focus();
        // else if (phoneError && inputRefs.current.phone) inputRefs.current.phone.focus();
        // else if (addressError && inputRefs.current.address) inputRefs.current.address.focus();
        else if ((usernameError || usernameExists) && inputRefs.current.username) inputRefs.current.username.focus();
        else if (emailError && inputRefs.current.email) inputRefs.current.email.focus();
        else if (passwordError && inputRefs.current.password) inputRefs.current.password.focus();
        else if (confirmPasswordError && inputRefs.current.confirmPassword) inputRefs.current.confirmPassword.focus();
      }, 0);
      return;
    }

    try {
      await authService.register(
        formData.username,
        formData.email,
        formData.password,
        formData.role,
        formData.fullname,
        formData.phone,
        formData.address
      );
      setSuccessMessage("User Registered Successfully. Login to proceed.");
      setTimeout(() => {
        switchToLogin();
      }, 1200);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Keyboard accessibility: submit on Enter in last field
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      // Only submit if not loading
      if (!isLoading) handleSubmit(e);
    }
  };

  // Responsive: adjust rowGroup to stack on small screens
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 600;

  return (
    <>
        <div style={styles.title}>Create Account</div>
        <div style={styles.subtitle}>Register to manage your events</div>

        {error && <div style={styles.error} role="alert">{error}</div>}
        {successMessage && <div style={styles.success} role="status">{successMessage}</div>}

        <form style={styles.form} onSubmit={handleSubmit} autoComplete="off" noValidate>
          {/* Full Name and Username in a row */}
          <div style={{ ...styles.rowGroup, flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 0 : 12 }}>
            {/* Full Name */}
            <div style={styles.rowItem}>
              <div style={styles.inputGroup}>
                <label htmlFor="register-fullname" style={styles.label}>Full Name</label>
                <div
                  style={{
                    ...styles.inputWrapper,
                    ...(fieldErrors.fullname ? styles.inputError : {})
                  }}
                >
                  <PersonIcon />
                  <input
                    id="register-fullname"
                    name="fullname"
                    type="text"
                    style={styles.input}
                    value={formData.fullname}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                    autoComplete="name"
                    aria-invalid={!!fieldErrors.fullname}
                    aria-describedby={fieldErrors.fullname ? "register-fullname-error" : undefined}
                    ref={setInputRef('fullname')}
                    tabIndex={0}
                  />
                </div>
                {fieldErrors.fullname && (
                  <div id="register-fullname-error" style={styles.fieldError} role="alert">
                    {fieldErrors.fullname}
                  </div>
                )}
              </div>
            </div>
            {/* Username */}
            <div style={styles.rowItem}>
              <div style={styles.inputGroup}>
                <label htmlFor="register-username" style={styles.label}>Username</label>
                <div
                  style={{
                    ...styles.inputWrapper,
                    ...(fieldErrors.username || usernameExists ? styles.inputError : {})
                  }}
                >
                  <PersonIcon />
                  <input
                    id="register-username"
                    name="username"
                    type="text"
                    style={styles.input}
                    value={formData.username}
                    onChange={handleChange}
                    required
                    placeholder="Enter your username"
                    autoComplete="username"
                    aria-invalid={!!(fieldErrors.username || usernameExists)}
                    aria-describedby={
                      fieldErrors.username || usernameExists
                        ? "register-username-error"
                        : undefined
                    }
                    ref={setInputRef('username')}
                    tabIndex={0}
                  />
                  {usernameChecking && (
                    <span style={{ marginLeft: 8 }}>
                      <Spinner />
                    </span>
                  )}
                </div>
                {(fieldErrors.username || usernameExists) && (
                  <div id="register-username-error" style={styles.fieldError} role="alert">
                    {fieldErrors.username || (usernameExists ? "Username already exists." : "")}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div style={styles.inputGroup}>
            <label htmlFor="register-email" style={styles.label}>Email</label>
            <div style={{
              ...styles.inputWrapper,
              ...(fieldErrors.email ? styles.inputError : {})
            }}>
              <EmailIcon />
              <input
                id="register-email"
                name="email"
                type="email"
                style={styles.input}
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
                autoComplete="email"
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
                ref={setInputRef('email')}
                tabIndex={0}
              />
            </div>
            {fieldErrors.email && (
              <div id="register-email-error" style={styles.fieldError} role="alert">
                {fieldErrors.email}
              </div>
            )}
          </div>
          {/* Password and Confirm Password in a row */}
          <div style={{ ...styles.rowGroup, flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 0 : 12 }}>
            {/* Password */}
            <div style={styles.rowItem}>
              <div style={styles.inputGroup}>
                <label htmlFor="register-password" style={styles.label}>Password</label>
                <div style={{
                  ...styles.inputWrapper,
                  ...(fieldErrors.password ? styles.inputError : {})
                }}>
                  <LockIcon />
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    style={styles.input}
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter your password"
                    autoComplete="new-password"
                    aria-invalid={!!fieldErrors.password}
                    aria-describedby={fieldErrors.password ? "register-password-error" : undefined}
                    ref={setInputRef('password')}
                    tabIndex={0}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#1976d2',
                      cursor: 'pointer',
                      fontSize: 16,
                      marginLeft: 4,
                      padding: 0,
                      outline: 'none',
                    }}
                    tabIndex={0}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
                {fieldErrors.password && (
                  <div id="register-password-error" style={styles.fieldError} role="alert">
                    {fieldErrors.password}
                  </div>
                )}
              </div>
            </div>
            {/* Confirm Password */}
            <div style={styles.rowItem}>
              <div style={styles.inputGroup}>
                <label htmlFor="register-confirmPassword" style={styles.label}>Confirm Password</label>
                <div style={{
                  ...styles.inputWrapper,
                  ...(fieldErrors.confirmPassword ? styles.inputError : {})
                }}>
                  <LockIcon />
                  <input
                    id="register-confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    style={styles.input}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    aria-invalid={!!fieldErrors.confirmPassword}
                    aria-describedby={fieldErrors.confirmPassword ? "register-confirmPassword-error" : undefined}
                    ref={setInputRef('confirmPassword')}
                    tabIndex={0}
                    onKeyDown={handleKeyDown}
                  />
                  <button
                    type="button"
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                    onClick={() => setShowConfirm((v) => !v)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#1976d2',
                      cursor: 'pointer',
                      fontSize: 16,
                      marginLeft: 4,
                      padding: 0,
                      outline: 'none',
                    }}
                    tabIndex={0}
                    title={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? "🙈" : "👁️"}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <div id="register-confirmPassword-error" style={styles.fieldError} role="alert">
                    {fieldErrors.confirmPassword}
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Role selection */}
          <div style={styles.inputGroup}>
            <span style={styles.label}>Role</span>
            <div style={{ ...styles.radioGroup, flexDirection: 'row', gap: 12 }}>
              <label style={{
                ...styles.radioLabel,
                background: formData.role === 'user' ? 'rgba(25,118,210,0.08)' : 'none'
              }}>
                <input
                  type="radio"
                  name="role"
                  value="user"
                  checked={formData.role === 'user'}
                  onChange={handleChange}
                  style={styles.radio}
                  required
                  tabIndex={0}
                />
                User
              </label>
              <label style={{
                ...styles.radioLabel,
                background: formData.role === 'organizer' ? 'rgba(25,118,210,0.08)' : 'none'
              }}>
                <input
                  type="radio"
                  name="role"
                  value="organizer"
                  checked={formData.role === 'organizer'}
                  onChange={handleChange}
                  style={styles.radio}
                  required
                  tabIndex={0}
                />
                Organizer
              </label>
            </div>
            <div style={styles.helperText}>
              Select your role. Choose 'organizer' for admin profile.
            </div>
          </div>
          <button
            type="submit"
            style={{
              ...styles.submitBtn,
              ...(isLoading ? styles.submitBtnDisabled : {})
            }}
            disabled={isLoading}
            tabIndex={0}
          >
            {isLoading && <Spinner />}
            {isLoading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <div style={styles.switchText}>
          Already have an account?
          <button type="button" style={styles.switchBtn} onClick={switchToLogin} tabIndex={0}>
            Login
          </button>
        </div>
        </>
  );
};

export default RegisterForm;