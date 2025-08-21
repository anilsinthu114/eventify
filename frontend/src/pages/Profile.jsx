import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import usersService from '../services/users';

// Inline styles for the profile page (adapted for divs and HTML elements)
const styles = {
  card: {
    borderRadius: 18,
    boxShadow: '0 6px 32px 0 rgba(60,72,100,0.12)',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    border: '1px solid #e3e8ee',
    padding: '32px 24px',
    maxWidth: 900,
    margin: '40px auto',
  },
  sectionTitle: {
    fontWeight: 700,
    letterSpacing: 0.5,
    color: '#2d3748',
    marginBottom: 8,
    fontSize: 32,
  },
  divider: {
    border: 0,
    borderTop: '1px solid #cbd5e1',
    margin: '24px 0',
  },
  gridContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 24,
    marginTop: 0,
    marginBottom: 0,
  },
  leftCol: {
    flex: '1 1 300px',
    maxWidth: 340,
    minWidth: 260,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    margin: '0 auto',
    padding: '0 8px',
  },
  rightCol: {
    flex: '2 1 400px',
    minWidth: 300,
    maxWidth: '100%',
  },
  avatarLabel: {
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
  },
  avatar: {
    width: 110,
    height: 110,
    marginBottom: 12,
    borderRadius: '50%',
    border: '3px solid #667eea',
    boxShadow: '0 4px 16px 0 rgba(102,126,234,0.18)',
    objectFit: 'cover',
    background: '#e2e8f0',
    fontSize: 48,
    color: '#667eea',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'box-shadow 0.3s, opacity 0.3s',
  },
  avatarHover: {
    opacity: 0.85,
    boxShadow: '0 8px 32px 0 rgba(102,126,234,0.28)',
  },
  avatarButton: {
    border: '1px solid #667eea',
    color: '#667eea',
    background: '#fff',
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 12,
    padding: '4px 16px',
    cursor: 'pointer',
    minWidth: 0,
    outline: 'none',
  },
  name: {
    fontWeight: 700,
    color: '#2d3748',
    marginTop: 4,
    marginBottom: 4,
    fontSize: 20,
    textAlign: 'center',
    width: '100%',
    wordBreak: 'break-word',
  },
  emailBox: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 48,
    background: '#f7fafc',
    borderRadius: 8,
    padding: '6px 10px',
    boxShadow: '0 1px 4px 0 rgba(60,72,100,0.06)',
    width: '100%',
    minHeight: 38,
    maxWidth: '100vw',
    boxSizing: 'border-box',
    gap: 8,
  },
  emailIcon: {
    color: '#667eea',
    fontSize: 22,
    marginRight: 8,
  },
  emailText: {
    fontWeight: 500,
    color: '#2d3748',
    marginRight: 8,
    fontSize: 15,
    wordBreak: 'break-all',
  },
  verifiedIcon: {
    marginLeft: 8,
    color: '#38a169',
    fontSize: 22,
    fontWeight: 700,
  },
  verifyButton: {
    marginLeft: 8,
    fontWeight: 600,
    color: '#e53e3e',
    border: '1px solid #e53e3e',
    borderRadius: 8,
    background: '#fff5f5',
    padding: '2px 12px',
    cursor: 'pointer',
    fontSize: 14,
  },
  connectedTitle: {
    fontWeight: 600,
    color: '#4a5568',
    marginTop: 10,
    marginBottom: 2,
    letterSpacing: 0.2,
    alignSelf: 'flex-start',
    width: '100%',
    fontSize: 15,
  },
  chipRow: {
    display: 'flex',
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 0,
    marginTop: 0,
    padding: 0,
    maxWidth: '100vw',
  },
  chip: {
    display: 'flex',
    alignItems: 'center',
    fontWeight: 500,
    fontSize: 14,
    padding: '0 12px',
    minHeight: 30,
    height: 30,
    borderRadius: 8,
    boxShadow: '0 2px 8px 0 rgba(60,72,100,0.08)',
    border: '1px solid #e2e8f0',
    background: '#fff',
    color: '#2d3748',
    cursor: 'pointer',
    marginRight: 8,
    marginBottom: 4,
    userSelect: 'none',
  },
  chipActiveGoogle: {
    background: 'linear-gradient(90deg, #f6d365 0%, #fda085 100%)',
    color: '#fff',
    border: '1px solid #fda085',
  },
  chipActiveFacebook: {
    background: 'linear-gradient(90deg, #43cea2 0%, #185a9d 100%)',
    color: '#fff',
    border: '1px solid #185a9d',
  },
  chipIcon: {
    marginRight: 6,
    fontSize: 18,
  },
  chipDelete: {
    marginLeft: 6,
    fontSize: 16,
    cursor: 'pointer',
    color: '#2d3748',
    background: 'none',
    border: 'none',
    outline: 'none',
  },
  sectionHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  sectionHeaderTitle: {
    fontWeight: 700,
    color: '#2d3748',
    fontSize: 20,
  },
  sectionHeaderActions: {
    display: 'flex',
    gap: 8,
  },
  actionButton: {
    borderRadius: 8,
    textTransform: 'none',
    fontWeight: 600,
    letterSpacing: 0.2,
    boxShadow: '0 2px 8px 0 rgba(60,72,100,0.08)',
    border: '1px solid #5a67d8',
    color: '#5a67d8',
    background: '#f7fafc',
    padding: '6px 18px',
    fontSize: 15,
    cursor: 'pointer',
    marginRight: 8,
  },
  actionButtonPrimary: {
    background: 'linear-gradient(90deg, #667eea 0%, #5a67d8 100%)',
    color: '#fff',
    fontWeight: 700,
    border: 'none',
  },
  actionButtonCancel: {
    color: '#5a67d8',
    border: '1px solid #5a67d8',
    background: '#f7fafc',
  },
  fieldLabel: {
    fontWeight: 500,
    color: '#718096',
    fontSize: 14,
    marginBottom: 2,
    marginLeft: 2,
    display: 'block',
  },
  input: {
    background: '#fff',
    borderRadius: 8,
    border: '1px solid #e2e8f0',
    fontWeight: 500,
    color: '#2d3748',
    padding: '10px 12px',
    width: '100%',
    fontSize: 15,
    marginBottom: 12,
    outline: 'none',
    boxSizing: 'border-box',
  },
  inputDisabled: {
    background: '#f7fafc',
    color: '#a0aec0',
    cursor: 'not-allowed',
  },
  fieldHelper: {
    color: '#a0aec0',
    fontSize: 13,
    marginLeft: 2,
    marginTop: 2,
    display: 'block',
  },
  valueSpan: {
    display: 'flex',
    alignItems: 'center',
    minHeight: 38,
    background: '#fff',
    borderRadius: 8,
    border: '1px solid #e2e8f0',
    fontWeight: 500,
    color: '#2d3748',
    padding: '10px 12px',
    fontSize: 15,
    marginBottom: 12,
    boxSizing: 'border-box',
    width: '100%',
    wordBreak: 'break-word',
  },
  valueSpanTextarea: {
    display: 'block',
    minHeight: 60,
    background: '#fff',
    borderRadius: 8,
    border: '1px solid #e2e8f0',
    fontWeight: 500,
    color: '#2d3748',
    padding: '10px 12px',
    fontSize: 15,
    marginBottom: 12,
    boxSizing: 'border-box',
    width: '100%',
    whiteSpace: 'pre-line',
    wordBreak: 'break-word',
  },
  snackbarBox: {
    backgroundColor: '#2d3748',
    color: 'white',
    padding: 16,
    borderRadius: 8,
    fontWeight: 500,
    fontSize: 16,
    letterSpacing: 0.2,
    boxShadow: '0 2px 8px 0 rgba(60,72,100,0.18)',
    position: 'fixed',
    left: '50%',
    bottom: 32,
    transform: 'translateX(-50%)',
    zIndex: 9999,
    minWidth: 240,
    textAlign: 'center',
  },
  snackbarSuccess: {
    backgroundColor: '#38a169',
  },
  snackbarError: {
    backgroundColor: '#e53e3e',
  },
  snackbarWarning: {
    backgroundColor: '#f6ad55',
  },
  loadingSpinner: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '60vh',
    fontSize: 48,
    color: '#667eea',
  },
  gridRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 24,
    marginBottom: 0,
  },
  gridItem: {
    flex: '1 1 200px',
    minWidth: 180,
    marginBottom: 12,
  },
  gridItemFull: {
    flex: '1 1 100%',
    minWidth: 180,
    marginBottom: 12,
  },
  verifyEmailButton: {
    background: 'linear-gradient(90deg, #f7971e 0%, #ffd200 100%)',
    color: '#2d3748',
    fontWeight: 700,
    borderRadius: 8,
    border: 'none',
    padding: '8px 18px',
    marginRight: 16,
    cursor: 'pointer',
    fontSize: 15,
  },
  verifyEmailButtonDisabled: {
    background: '#f7fafc',
    color: '#a0aec0',
    cursor: 'not-allowed',
  },
  verifyEmailHelper: {
    marginLeft: 16,
    color: '#718096',
    fontSize: 13,
  },
};

function GoogleSvg({ style }) {
  return (
    <svg style={style} width="18" height="18" viewBox="0 0 24 24">
      <g>
        <path fill="#EA4335" d="M12 10.8v3.6h5.1c-.2 1.1-1.3 3.2-5.1 3.2-3.1 0-5.6-2.6-5.6-5.6s2.5-5.6 5.6-5.6c1.8 0 3 .7 3.7 1.4l2.5-2.5C16.7 3.7 14.6 2.7 12 2.7 6.8 2.7 2.7 6.8 2.7 12s4.1 9.3 9.3 9.3c5.3 0 8.8-3.7 8.8-8.8 0-.6-.1-1.1-.2-1.6H12z"/>
        <path fill="#34A853" d="M3.5 7.1l3 2.2c.8-1.5 2.2-2.6 4-2.6 1.1 0 2.1.4 2.8 1.1l2.1-2.1C13.9 3.7 12 2.7 10 2.7c-2.7 0-5 1.6-6.5 4.4z"/>
        <path fill="#FBBC05" d="M12 21.3c2.6 0 4.7-.9 6.2-2.4l-3-2.5c-.8.6-1.8 1-3.2 1-2.5 0-4.6-1.7-5.3-4.1l-3 2.3c1.5 2.8 4.3 4.7 7.3 4.7z"/>
        <path fill="#4285F4" d="M21.3 12.2c0-.6-.1-1.1-.2-1.6H12v3.6h5.1c-.2 1.1-1.3 3.2-5.1 3.2-3.1 0-5.6-2.6-5.6-5.6s2.5-5.6 5.6-5.6c1.8 0 3 .7 3.7 1.4l2.5-2.5C16.7 3.7 14.6 2.7 12 2.7 6.8 2.7 2.7 6.8 2.7 12s4.1 9.3 9.3 9.3c5.3 0 8.8-3.7 8.8-8.8z"/>
      </g>
    </svg>
  );
}

function FacebookSvg({ style }) {
  return (
    <svg style={style} width="18" height="18" viewBox="0 0 24 24">
      <path fill="#1877F3" d="M22.675 0h-21.35C.595 0 0 .592 0 1.326v21.348C0 23.408.595 24 1.325 24h11.495v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.797.143v3.24l-1.918.001c-1.504 0-1.797.715-1.797 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.406 24 24 23.408 24 22.674V1.326C24 .592 23.406 0 22.675 0"/>
    </svg>
  );
}

function LinkSvg({ style }) {
  return (
    <svg style={style} width="16" height="16" viewBox="0 0 24 24">
      <path fill="#2d3748" d="M17 7h-2v2h2a3 3 0 0 1 0 6h-2v2h2a5 5 0 0 0 0-10zm-10 5a5 5 0 0 0 5 5h2v-2h-2a3 3 0 0 1 0-6h2V7h-2a5 5 0 0 0-5 5zm3 1h4v-2h-4v2z"/>
    </svg>
  );
}

function UnlinkSvg({ style }) {
  return (
    <svg style={style} width="16" height="16" viewBox="0 0 24 24">
      <path fill="#2d3748" d="M17 7h-2v2h2a3 3 0 0 1 0 6h-2v2h2a5 5 0 0 0 0-10zm-10 5a5 5 0 0 0 5 5h2v-2h-2a3 3 0 0 1 0-6h2V7h-2a5 5 0 0 0-5 5zm-2.293 6.707l14-14 1.414 1.414-14 14z"/>
    </svg>
  );
}

function EmailSvg({ style }) {
  return (
    <svg style={style} width="22" height="22" viewBox="0 0 24 24">
      <path fill="#667eea" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 2v.01L12 13 4 6.01V6h16zm0 12H4V8.99l8 6.99 8-6.99V18z"/>
    </svg>
  );
}

function UploadSvg({ style }) {
  return (
    <svg style={style} width="18" height="18" viewBox="0 0 24 24">
      <path fill="#667eea" d="M5 20h14v-2H5v2zm7-18l-7 7h4v6h6v-6h4l-7-7z"/>
    </svg>
  );
}

function SaveSvg({ style }) {
  return (
    <svg style={style} width="18" height="18" viewBox="0 0 24 24">
      <path fill="#fff" d="M17 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm0 16H5V5h11.17L19 7.83V19zm-7-2h2v-2h-2v2zm0-4h2v-4h-2v4z"/>
    </svg>
  );
}

function EditSvg({ style }) {
  return (
    <svg style={style} width="18" height="18" viewBox="0 0 24 24">
      <path fill="#5a67d8" d="M3 17.25V21h3.75l11.06-11.06-3.75-3.75L3 17.25zm14.71-9.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
    </svg>
  );
}

function CancelSvg({ style }) {
  return (
    <svg style={style} width="18" height="18" viewBox="0 0 24 24">
      <path fill="#5a67d8" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/>
    </svg>
  );
}

function VerifiedSvg({ style }) {
  return (
    <svg style={style} width="22" height="22" viewBox="0 0 24 24">
      <path fill="#38a169" d="M12 2l1.09 3.41L16 6.18l-2.45 2.45.58 3.37-3.13-1.65-3.13 1.65.58-3.37L8 6.18l2.91-.77L12 2zm0 17.27l-6.18-3.73 1.64-7.03L12 13.77l4.54-2.26 1.64 7.03L12 19.27z"/>
    </svg>
  );
}

const ProfilePage = () => {
  const { user } = useAuth();
  const users = usersService;
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [emailVerificationSent, setEmailVerificationSent] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewImage, setPreviewImage] = useState('');

  // Instead of a plain object, keep formData as a FormData instance for multipart
  const [formData, setFormData] = useState(() => {
    const fd = new FormData();
    fd.set('full_name', '');
    fd.set('phone', '');
    fd.set('address', '');
    fd.set('email', '');
    return fd;
  });

  // Helper to fetch and set profile and formData
  const fetchAndSetProfile = async () => {
    try {
      const response = await users.getProfile(user.token);
      const result = response.data;
      setProfile(result);

      const fd = new FormData();
      fd.set('full_name', result.full_name);
      fd.set('phone', result.phone);
      fd.set('address', result.address);
      fd.set('email', result.email);
      setFormData(fd);

      setPreviewImage(result.profile_picture);
      setLoading(false);
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to load profile', severity: 'error' });
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAndSetProfile();
    // eslint-disable-next-line
  }, [user.token, users]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size < 2 * 1024 * 1024) { // 2MB limit
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);

      // Set the file in formData (multipart)
      setFormData(prev => {
        const fd = new FormData();
        // Copy previous fields except profile_picture
        for (let [key, value] of prev.entries()) {
          if (key !== 'profile_picture') {
            fd.set(key, value);
          }
        }
        fd.set('profile_picture', file);
        return fd;
      });
    } else {
      setSnackbar({ open: true, message: 'Image must be less than 2MB', severity: 'error' });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const fd = new FormData();
      // Copy all previous fields except the one being changed
      for (let [key, val] of prev.entries()) {
        if (key !== name) {
          fd.set(key, val);
        }
      }
      fd.set(name, value);
      // If profile_picture was set, keep it
      if (prev.get('profile_picture')) {
        fd.set('profile_picture', prev.get('profile_picture'));
      }
      return fd;
    });
  };

  // Always send all fields, and always send profile_picture (file or original)
  const handleSaveProfile = async () => {
    try {
      // Get the latest profile data before update (for UI consistency)
      const beforeUpdateProfile = await users.getProfile(user.token);

      // Prepare FormData for multipart
      const formDataToSend = new FormData();
      // Copy all fields from formData state
      for (let [key, value] of formData.entries()) {
        // If profile_picture, ensure it's a File
        if (key === 'profile_picture' && value instanceof File) {
          formDataToSend.set(key, value);
        } else if (key !== 'profile_picture') {
          formDataToSend.set(key, value);
        }
      }

      // If no new file selected, but there is an existing profile_picture, fetch and append as File
      if (!formDataToSend.has('profile_picture') && beforeUpdateProfile && beforeUpdateProfile.profile_picture) {
        try {
          const response = await fetch(beforeUpdateProfile.profile_picture);
          const blob = await response.blob();
          const urlParts = beforeUpdateProfile.profile_picture.split('/');
          const filename = urlParts[urlParts.length - 1] || 'profile_picture.jpg';
          const file = new File([blob], filename, { type: blob.type });
          formDataToSend.set('profile_picture', file);
        } catch (err) {
          // If fetch fails, skip appending profile_picture
        }
      }

      // Update profile
      await users.updateProfile(formDataToSend, user.token);

      // Get the latest profile data after update
      const afterUpdateProfile = await users.getProfile(user.token);

      setProfile(afterUpdateProfile);

      // Update formData state as FormData (multipart)
      const fd = new FormData();
      fd.set('full_name', afterUpdateProfile.full_name || '');
      fd.set('phone', afterUpdateProfile.phone || '');
      fd.set('address', afterUpdateProfile.address || '');
      fd.set('email', afterUpdateProfile.email || '');
      setFormData(fd);

      setPreviewImage(afterUpdateProfile.profile_picture || '');
      setEditMode(false);
      setSelectedFile(null);
      setSnackbar({ open: true, message: 'Profile updated successfully', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: error?.response?.data?.message || error?.message || 'Update failed', severity: 'error' });
    }
  };

  const handleSendVerificationEmail = async () => {
    if (!newEmail || newEmail === profile.email) {
      setSnackbar({ open: true, message: 'Please enter a new email address', severity: 'warning' });
      return;
    }

    try {
      await axios.post('/api/users/send-verification', { email: newEmail }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setEmailVerificationSent(true);
      setSnackbar({ open: true, message: 'Verification email sent', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: error?.response?.data?.message || error?.message || 'Failed to send verification', severity: 'error' });
    }
  };

  const handleLinkProvider = async (provider) => {
    try {
      const response = await axios.post(`/api/auth/${provider}`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      // Redirect to OAuth or handle popup based on your implementation
      if (response.data && response.data.redirectUrl) {
        window.location.href = response.data.redirectUrl;
      } else {
        setSnackbar({ open: true, message: 'No redirect URL provided by server', severity: 'error' });
      }
    } catch (error) {
      setSnackbar({ open: true, message: error?.response?.data?.message || error?.message || 'Failed to link provider', severity: 'error' });
    }
  };

  const handleUnlinkProvider = async (provider) => {
    try {
      await axios.post(`/api/auth/unlink/${provider}`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      // After unlink, get the latest profile from backend
      const updatedProfile = await users.getProfile(user.token);
      setProfile(updatedProfile);
      setSnackbar({ open: true, message: `${provider} unlinked successfully`, severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: error?.response?.data?.message || error?.message || 'Failed to unlink provider', severity: 'error' });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Helper to get value from FormData for input
  const getFormDataValue = (key) => {
    const value = formData.get ? formData.get(key) || '' : '';
    return value;
  };

  if (loading) {
    return (
      <div style={styles.loadingSpinner}>
        <span role="img" aria-label="Loading">⏳</span>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <div style={styles.sectionTitle}>My Profile</div>
      <hr style={styles.divider} />

      <div style={styles.gridContainer}>
        {/* Left Column - Avatar and Social */}
        <div style={styles.leftCol}>
          <input
            accept="image/*"
            id="avatar-upload"
            type="file"
            style={{ display: 'none' }}
            onChange={handleFileChange}
            disabled={!editMode}
          />
          <label htmlFor="avatar-upload" style={styles.avatarLabel}>
            <div
              style={{
                ...styles.avatar,
                ...(editMode ? styles.avatarHover : {}),
                backgroundImage: previewImage ? `url(${previewImage})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                color: previewImage ? 'transparent' : '#667eea',
              }}
              title="Profile Picture"
            >
              {!previewImage &&
                ((profile?.full_name && profile.full_name.charAt(0)) ||
                  (profile?.username && profile.username.charAt(0)) ||
                  '?')}
            </div>
            {editMode && (
              <button
                type="button"
                style={styles.avatarButton}
                onClick={() => {
                  document.getElementById('avatar-upload').click();
                }}
              >
                <UploadSvg style={{ marginRight: 6, verticalAlign: 'middle' }} />
                Change Photo
              </button>
            )}
          </label>

          <div style={styles.name}>
            {profile?.full_name || profile?.username}
          </div>

          <div style={styles.emailBox}>
            <EmailSvg style={styles.emailIcon} />
            <span style={styles.emailText}>{profile?.email}</span>
            {profile?.email_verified ? (
              <span style={styles.verifiedIcon} title="Verified">
                <VerifiedSvg style={{ verticalAlign: 'middle' }} />
              </span>
            ) : (
              <button
                type="button"
                style={styles.verifyButton}
                onClick={() => {
                  setSnackbar({
                    open: true,
                    message: 'Resend verification email from settings',
                    severity: 'info'
                  });
                }}
              >
                Verify
              </button>
            )}
          </div>

          <div style={styles.connectedTitle}>Connected Accounts</div>
          <div style={styles.chipRow}>
            <div
              style={{
                ...styles.chip,
                ...(profile?.provider === 'google' ? styles.chipActiveGoogle : {}),
              }}
              onClick={() =>
                profile?.provider === 'google'
                  ? handleUnlinkProvider('google')
                  : handleLinkProvider('google')
              }
              title={
                profile?.provider === 'google'
                  ? 'Unlink Google'
                  : 'Link Google'
              }
            >
              <GoogleSvg style={styles.chipIcon} />
              Google
              <button
                type="button"
                style={styles.chipDelete}
                tabIndex={-1}
                aria-label={
                  profile?.provider === 'google'
                    ? 'Unlink Google'
                    : 'Link Google'
                }
                onClick={e => {
                  e.stopPropagation();
                  profile?.provider === 'google'
                    ? handleUnlinkProvider('google')
                    : handleLinkProvider('google');
                }}
              >
                {profile?.provider === 'google' ? <UnlinkSvg /> : <LinkSvg />}
              </button>
            </div>
            <div
              style={{
                ...styles.chip,
                ...(profile?.provider === 'facebook' ? styles.chipActiveFacebook : {}),
              }}
              onClick={() =>
                profile?.provider === 'facebook'
                  ? handleUnlinkProvider('facebook')
                  : handleLinkProvider('facebook')
              }
              title={
                profile?.provider === 'facebook'
                  ? 'Unlink Facebook'
                  : 'Link Facebook'
              }
            >
              <FacebookSvg style={styles.chipIcon} />
              Facebook
              <button
                type="button"
                style={styles.chipDelete}
                tabIndex={-1}
                aria-label={
                  profile?.provider === 'facebook'
                    ? 'Unlink Facebook'
                    : 'Link Facebook'
                }
                onClick={e => {
                  e.stopPropagation();
                  profile?.provider === 'facebook'
                    ? handleUnlinkProvider('facebook')
                    : handleLinkProvider('facebook');
                }}
              >
                {profile?.provider === 'facebook' ? <UnlinkSvg /> : <LinkSvg />}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column - Profile Info */}
        <div style={styles.rightCol}>
          <div style={styles.sectionHeaderRow}>
            <div style={styles.sectionHeaderTitle}>Personal Information</div>
            <div style={styles.sectionHeaderActions}>
              {editMode ? (
                <>
                  <button
                    type="button"
                    style={{ ...styles.actionButton, ...styles.actionButtonPrimary }}
                    onClick={handleSaveProfile}
                  >
                    <SaveSvg style={{ marginRight: 6, verticalAlign: 'middle' }} />
                    Save
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.actionButton, ...styles.actionButtonCancel }}
                    onClick={async () => {
                      setEditMode(false);
                      setSelectedFile(null);
                      setLoading(true);
                      await fetchAndSetProfile();
                      setLoading(false);
                    }}
                  >
                    <CancelSvg style={{ marginRight: 6, verticalAlign: 'middle' }} />
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  style={styles.actionButton}
                  onClick={async () => {
                    setLoading(true);
                    await fetchAndSetProfile();
                    setLoading(false);
                    setEditMode(true);
                  }}
                >
                  <EditSvg style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              if (editMode) handleSaveProfile();
            }}
            autoComplete="off"
          >
            <div style={styles.gridRow}>
              <div style={styles.gridItem}>
                <label style={styles.fieldLabel} htmlFor="full_name">Full Name</label>
                {editMode ? (
                  <input
                    id="full_name"
                    name="full_name"
                    type="text"
                    value={getFormDataValue('full_name')}
                    onChange={handleInputChange}
                    disabled={!editMode}
                    style={{
                      ...styles.input,
                      ...(editMode ? {} : styles.inputDisabled),
                    }}
                    autoComplete="off"
                  />
                ) : (
                  <span style={styles.valueSpan}>
                    <svg style={{ marginRight: 8, color: '#667eea' }} width="18" height="18" viewBox="0 0 24 24">
                      <path fill="#667eea" d="M12 12c2.7 0 8 1.34 8 4v2H4v-2c0-2.66 5.3-4 8-4zm0-2a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"/>
                    </svg>
                    {getFormDataValue('full_name') || <span style={{ color: '#a0aec0' }}>Not set</span>}
                  </span>
                )}
              </div>
              <div style={styles.gridItem}>
                <label style={styles.fieldLabel} htmlFor="phone">Phone</label>
                {editMode ? (
                  <input
                    id="phone"
                    name="phone"
                    type="text"
                    value={getFormDataValue('phone')}
                    onChange={handleInputChange}
                    disabled={!editMode}
                    style={{
                      ...styles.input,
                      ...(editMode ? {} : styles.inputDisabled),
                    }}
                    autoComplete="off"
                  />
                ) : (
                  <span style={styles.valueSpan}>
                    <svg style={{ marginRight: 8, color: '#667eea' }} width="18" height="18" viewBox="0 0 24 24">
                      <path fill="#667eea" d="M6.62 10.79a15.053 15.053 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.07 21 3 13.93 3 5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.2 2.2z"/>
                    </svg>
                    {getFormDataValue('phone') || <span style={{ color: '#a0aec0' }}>Not set</span>}
                  </span>
                )}
              </div>
            </div>
            <div style={styles.gridRow}>
              <div style={styles.gridItemFull}>
                <label style={styles.fieldLabel} htmlFor="address">Address</label>
                {editMode ? (
                  <textarea
                    id="address"
                    name="address"
                    value={getFormDataValue('address')}
                    onChange={handleInputChange}
                    disabled={!editMode}
                    rows={3}
                    style={{
                      ...styles.input,
                      ...(editMode ? {} : styles.inputDisabled),
                      resize: 'vertical',
                    }}
                    autoComplete="off"
                  />
                ) : (
                  <span style={styles.valueSpanTextarea}>
                    <svg style={{ marginRight: 8, color: '#667eea', verticalAlign: 'top' }} width="18" height="18" viewBox="0 0 24 24">
                      <path fill="#667eea" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/>
                    </svg>
                    {getFormDataValue('address') ? getFormDataValue('address') : <span style={{ color: '#a0aec0' }}>Not set</span>}
                  </span>
                )}
              </div>
            </div>
            <div style={styles.gridRow}>
              <div style={styles.gridItemFull}>
                <label style={styles.fieldLabel} htmlFor="email">Email</label>
                {editMode && profile?.provider === 'local' ? (
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={getFormDataValue('email')}
                    onChange={e => {
                      setNewEmail(e.target.value);
                      setEmailVerificationSent(false);
                      handleInputChange(e);
                    }}
                    disabled={!editMode || profile?.provider !== 'local'}
                    style={{
                      ...styles.input,
                      ...((!editMode || profile?.provider !== 'local') ? styles.inputDisabled : {}),
                    }}
                    autoComplete="off"
                  />
                ) : (
                  <span style={styles.valueSpan}>
                    <EmailSvg style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    {getFormDataValue('email') || <span style={{ color: '#a0aec0' }}>Not set</span>}
                    {profile?.email_verified ? (
                      <span style={{ marginLeft: 8, verticalAlign: 'middle' }} title="Verified">
                        <VerifiedSvg style={{ verticalAlign: 'middle' }} />
                      </span>
                    ) : (
                      <span style={{ marginLeft: 8, color: '#e53e3e', fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                        <svg style={{ marginRight: 2, verticalAlign: 'middle' }} width="16" height="16" viewBox="0 0 24 24">
                          <path fill="#e53e3e" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                        </svg>
                        Not Verified
                      </span>
                    )}
                  </span>
                )}
                {profile?.provider !== 'local' && (
                  <span style={styles.fieldHelper}>
                    Email cannot be changed for social logins
                  </span>
                )}
              </div>
            </div>
            {editMode && profile?.provider === 'local' && (
              <div style={styles.gridRow}>
                <div style={styles.gridItemFull}>
                  <button
                    type="button"
                    style={{
                      ...styles.verifyEmailButton,
                      ...((!newEmail || newEmail === profile?.email || emailVerificationSent)
                        ? styles.verifyEmailButtonDisabled
                        : {}),
                    }}
                    onClick={handleSendVerificationEmail}
                    disabled={!newEmail || newEmail === profile?.email || emailVerificationSent}
                  >
                    {emailVerificationSent ? 'Verification Sent' : 'Verify New Email'}
                  </button>
                  {emailVerificationSent && (
                    <span style={styles.verifyEmailHelper}>
                      Check your inbox for verification link
                    </span>
                  )}
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      {snackbar.open && (
        <div
          style={{
            ...styles.snackbarBox,
            ...(snackbar.severity === 'error'
              ? styles.snackbarError
              : snackbar.severity === 'success'
              ? styles.snackbarSuccess
              : styles.snackbarWarning),
          }}
          onClick={handleCloseSnackbar}
        >
          {snackbar.message}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;