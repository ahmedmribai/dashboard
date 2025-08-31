import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optional: attach auth token from authStore if available
export const withAuth = () => {
  try {
    // Lazy import to avoid circular deps
    const { useAuthStore } = require('../stores/authStore');
    const token = useAuthStore.getState().token;
    if (token) {
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  } catch (_) {
    // ignore
  }
};
