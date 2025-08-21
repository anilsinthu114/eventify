// services/events.js
import api from './api';

const getEvents = async (params = {}) => {
  const res = await api.get('/events', { params });
  return res.data;
};

const getEventById = async (id) => {
  const res = await api.get(`/events/${id}`);
  return res.data;
};

const createEvent = async (eventData, token) => {
  const res = await api.post('/events', eventData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

const updateEvent = async (id, eventData, token) => {
  const res = await api.put(`/events/${id}`, eventData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

const deleteEvent = async (id, token) => {
  const res = await api.delete(`/events/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

const getFilteredEvents = async (params = {}) => {
  const res = await api.get('/events', { params });
  return res.data;
};

export default { getEvents, getEventById, createEvent, updateEvent, deleteEvent, getFilteredEvents };
