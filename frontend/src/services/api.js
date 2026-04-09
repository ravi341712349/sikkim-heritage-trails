import axios from 'axios';
import { auth, isFirebaseConfigured } from './firebase';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use(async (config) => {
  if (isFirebaseConfigured) {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  }

  try {
    const session = JSON.parse(localStorage.getItem('mos_local_auth_session') || 'null');
    if (session?.email) {
      config.headers['X-Demo-User-Email'] = session.email;
      config.headers['X-Demo-Admin'] = String(session.email === 'admin@sikkim.com');
    }
  } catch {
    return config;
  }

  return config;
});

// Monasteries
export const getMonasteries = (params) => api.get('/monasteries', { params });
export const getMonastery = (id) => api.get(`/monasteries/${id}`);
export const createMonastery = (data) => api.post('/monasteries', data);
export const updateMonastery = (id, data) => api.put(`/monasteries/${id}`, data);
export const deleteMonastery = (id) => api.delete(`/monasteries/${id}`);

// Feedback
export const submitFeedback = (data) => api.post('/feedback', data);
export const getMonasteryFeedback = (monasteryId) => api.get(`/feedback/${monasteryId}`);
export const getAllFeedback = () => api.get('/feedback');
export const deleteFeedback = (id) => api.delete(`/feedback/${id}`);

// Gallery
export const getGallery = (params) => api.get('/gallery', { params });
export const getPendingGallery = () => api.get('/gallery/pending');
export const uploadPhoto = (data) => api.post('/gallery/upload', data);
export const approvePhoto = (id) => api.put(`/gallery/${id}/approve`);
export const deletePhoto = (id) => api.delete(`/gallery/${id}`);

// Stats
export const getStats = () => api.get('/stats');

// Users
export const syncCurrentUserProfile = () => api.post('/users/sync');
export const getUsers = () => api.get('/users');

// Trip
export const optimizeTrip = (monasteryIds) => api.post('/trip/optimize', { monastery_ids: monasteryIds });

export default api;
