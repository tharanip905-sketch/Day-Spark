import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getStoredToken() {
  return localStorage.getItem('taskflow_token') || sessionStorage.getItem('taskflow_token');
}

export function setStoredToken(token, rememberMe = true) {
  if (rememberMe) {
    localStorage.setItem('taskflow_token', token);
    sessionStorage.removeItem('taskflow_token');
  } else {
    sessionStorage.setItem('taskflow_token', token);
    localStorage.removeItem('taskflow_token');
  }
}

export function clearStoredToken() {
  localStorage.removeItem('taskflow_token');
  sessionStorage.removeItem('taskflow_token');
}

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && getStoredToken()) {
      clearStoredToken();
      window.dispatchEvent(new CustomEvent('taskflow:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
