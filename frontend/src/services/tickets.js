import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const registerForEvent = async (registrationData) => {
  const response = await axios.post(`${API_URL}/registrations`, registrationData);
  return response.data;
};

const getEventTickets = async (eventId) => {
  const response = await axios.get(`${API_URL}/tickets/event/${eventId}`);
  return response.data;
};

export default {
  registerForEvent,
  getEventTickets
};