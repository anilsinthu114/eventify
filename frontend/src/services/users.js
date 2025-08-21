import api from './api'; // Use the shared api instance (with interceptors, etc.)

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Helper to add Bearer token if provided
const rRequest = (config = {}, accessToken) => {
  if (accessToken) {
    return {
      ...config,
      headers: {
        ...(config.headers || {}),
        Authorization: `Bearer ${accessToken}`,
      },
    };
  }
  return config;
};

// Always return .data for getProfile for consistency
const getProfile = async (accessToken) => {
  console.debug('[usersService] getProfile called with accessToken:', accessToken);
  const res = await api.get(
    `${API_URL}/users/me`,
    rRequest({}, accessToken)
  );
  console.debug('[usersService] getProfile response:', res.data);
  return res.data;
};

// For sending images, use multipart/form-data and do NOT set Content-Type manually
// If profile_picture is present and is a File, always send as multipart/form-data
const updateProfile = async (data, accessToken) => {
  console.debug('[usersService] updateProfile called with data:', data, 'accessToken:', accessToken);

  let payload;
  let config = {
    ...rRequest({}, accessToken)
  };

  // Always treat profile_picture as a file and use FormData if present
  if (
    data &&
    typeof data === 'object' &&
    data.profile_picture &&
    (typeof File !== "undefined" && data.profile_picture instanceof File)
  ) {
    const formData = new FormData();
    // Append all fields except profile_picture
    Object.keys(data).forEach(key => {
      if (key === 'profile_picture') return;
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    // Append the file
    formData.append('profile_picture', data.profile_picture);
    payload = formData;

    // Remove Content-Type if present (axios will set it for FormData)
    if (config.headers && config.headers['Content-Type']) {
      delete config.headers['Content-Type'];
    }
    console.debug('[usersService] updateProfile using FormData payload');
  } else {
    // If no file, send as JSON
    payload = data;
    if (config.headers) {
      config.headers['Content-Type'] = 'application/json';
    } else {
      config.headers = { 'Content-Type': 'application/json' };
    }
    console.debug('[usersService] updateProfile using JSON payload');
  }

  const res = await api.put(
    `${API_URL}/users/me`,
    payload,
    config
  );
  console.debug('[usersService] updateProfile response:', res.data);
  return res.data;
};

const getBookingsHistory = async (accessToken) => {
  console.debug('[usersService] getBookingsHistory called with accessToken:', accessToken);
  const res = await api.get(
    `${API_URL}/users/me/bookings`,
    rRequest({}, accessToken)
  );
  console.debug('[usersService] getBookingsHistory response:', res.data);
  return res.data;
};

export default {
  getProfile,
  updateProfile,
  getBookingsHistory
};