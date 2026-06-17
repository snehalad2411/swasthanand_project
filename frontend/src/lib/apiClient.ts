/**
 * Centralized Axios API Client
 *
 * All backend communication goes through this instance.
 * - Automatically prefixes the backend base URL.
 * - Attaches Authorization token from localStorage on every request.
 * - Globally catches 401 Unauthorized errors and redirects to login.
 */
import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const SESSION_KEY = 'swasthanand_session';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 second global timeout
});

// ─── Request Interceptor ────────────────────────────────────────────────────
// Attach the user's session token to every outgoing request
apiClient.interceptors.request.use(
  (config) => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const { user } = JSON.parse(saved);
        if (user?.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      }
    } catch (_) {
      // Silently ignore malformed session data
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ───────────────────────────────────────────────────
// Globally handle auth expiry — redirect to home on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Session expired: clear local storage and redirect
      localStorage.removeItem(SESSION_KEY);
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
