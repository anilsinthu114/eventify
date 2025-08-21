import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';
import jwtDecode from 'jwt-decode';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/auth';

const AuthContext = createContext();

const getTokenExp = (token) => {
  if (!token) return 0;
  try {
    const { exp } = jwtDecode(token);
    return exp * 1000;
  } catch (err) {
    return 0;
  }
};

const isTokenValid = (token) => {
  if (!token) return false;
  try {
    const { exp } = jwtDecode(token);
    return Date.now() < exp * 1000;
  } catch (err) {
    return false;
  }
};

const AuthProviderCore = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // Set auth header dynamically for all requests
  const setAuthHeader = (accessToken) => {
    if (accessToken) {
      authService.setAuthHeader(`Bearer ${accessToken}`);
    } else {
      authService.setAuthHeader(null);
    }
  };

  // Validate tokens and refresh if needed
  const validateTokens = async (storedUser) => {
    if (!storedUser) return null;
    let { accessToken, refreshToken } = storedUser;

    // If accessToken is valid, use it
    if (isTokenValid(accessToken)) {
      setAuthHeader(accessToken);
      return storedUser;
    }

    // If accessToken expired but refreshToken is valid, try to refresh
    if (isTokenValid(refreshToken)) {
      try {
        const refreshed = await authService.refreshToken(refreshToken);
        setAuthHeader(refreshed.accessToken);
        localStorage.setItem('user', JSON.stringify(refreshed));
        return refreshed;
      } catch (err) {
        console.error('Token refresh failed:', err);
        return null;
      }
    }

    // Both tokens invalid
    return null;
  };

  // Initialize authentication state from localStorage
  const initializeAuth = useCallback(async () => {
    setLoading(true);
    try {
      const storedUserStr = localStorage.getItem('user');
      if (!storedUserStr) {
        setAuthHeader(null);
        setUser(null);
        setLoading(false);
        return;
      }
      const storedUser = JSON.parse(storedUserStr);

      const validUser = await validateTokens(storedUser);
      if (validUser) {
        setUser(validUser);
        setAuthHeader(validUser.accessToken);
      } else {
        handleLogout();
      }
    } catch (err) {
      console.error('Auth initialization error:', err);
      handleLogout();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initializeAuth();
    // eslint-disable-next-line
  }, [initializeAuth]);

  // Store user in both state and localStorage, update header
  const handleAuthSuccess = (data) => {
    if (!data) return;
    setUser(data);
    localStorage.setItem('user', JSON.stringify(data));
    setAuthHeader(data.accessToken);
    setError(null);
  };

  // Expose setUser for direct use and localStorage store, update header
  const setUserDebug = (data) => {
    setUser(data);
    if (data) {
      localStorage.setItem('user', JSON.stringify(data));
      setAuthHeader(data.accessToken);
    } else {
      localStorage.removeItem('user');
      setAuthHeader(null);
    }
  };

  // Handle authentication errors
  const handleAuthError = (error) => {
    let errorMessage = 'Authentication failed. Please try again.';
    if (error.response) {
      switch (error.response.status) {
        case 401:
          errorMessage = 'Session expired. Please login again.';
          handleLogout();
          break;
        case 403:
          errorMessage = 'You do not have permission for this action.';
          break;
        case 400:
          errorMessage = error.response.data?.message || 'Invalid request';
          break;
        default:
          errorMessage = error.response.data?.message || errorMessage;
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    console.error('Auth error:', error);
    setError(errorMessage);
    return { success: false, message: errorMessage };
  };

  // Logout: clear user, localStorage, and tokens, then redirect
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setAuthHeader(null);
    authService.clearTokens();
    navigate('/login', { state: { from: window.location.pathname } });
  };

  // Register a new user
  const register = async (username, email, password, role = 'attendee') => {
    try {
      const userData = await authService.register(username, email, password, role);
      handleAuthSuccess(userData);
      return { success: true };
    } catch (error) {
      return handleAuthError(error);
    }
  };

  // Google login handler
  const loginWithGoogle = async (credentialResponse) => {
    try {
      const credential = credentialResponse.credential || credentialResponse.access_token;
      if (!credential) throw new Error('Invalid Google credential');
      const userData = await authService.loginWithGoogle(credential);
      handleAuthSuccess(userData);
      return { success: true };
    } catch (error) {
      return handleAuthError(error);
    }
  };

  // Google sign-in hook
  const googleSignIn = useGoogleLogin({
    onSuccess: loginWithGoogle,
    onError: (error) => {
      console.error('Google auth error:', error);
      setError('Google authentication failed. Please try another method.');
    },
    flow: 'implicit',
    scope: 'openid profile email',
  });

  // Logout function
  const logout = async () => {
    try {
      if (user?.accessToken) {
        await authService.logout(user.accessToken);
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      handleLogout();
    }
  };

  // Auth state helpers
  const isAuthenticated = () => {
    if (!user) return false;
    const { accessToken, refreshToken } = user;
    // If accessToken valid, authenticated
    if (isTokenValid(accessToken)) return true;
    // If accessToken expired but refreshToken valid, try to refresh
    if (isTokenValid(refreshToken)) return true;
    return false;
  };

  const hasRole = (role) => isAuthenticated() && user?.roles?.includes(role);

  // Expose a way to get the current accessToken for API calls
  const getAccessToken = () => {
    if (!user) return null;
    if (isTokenValid(user.accessToken)) return user.accessToken;
    // Optionally, could trigger a refresh here and update state
    return null;
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated,
    hasRole,
    register,
    loginWithGoogle,
    googleSignIn,
    logout,
    handleAuthSuccess, // Exposed for direct use
    setUser: setUserDebug, // Exposed for direct use
    getAccessToken,
    // login is intentionally not provided here
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

const AuthProvider = ({ children }) => {
  const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
  if (!clientId) {
    console.warn('Google Client ID is not configured');
    return <AuthProviderCore>{children}</AuthProviderCore>;
  }
  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AuthProviderCore>{children}</AuthProviderCore>
    </GoogleOAuthProvider>
  );
};

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { AuthProvider, useAuth };
