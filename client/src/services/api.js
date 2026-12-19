import axios from 'axios';

const DEV_FALLBACK_BASE_URL = 'http://localhost:5000/api';

function normalizeApiBaseUrl(rawUrl) {
  const value = (rawUrl || '').trim();
  if (!value) {
    return import.meta.env.DEV ? DEV_FALLBACK_BASE_URL : '/api';
  }

  const trimmed = value.replace(/\/+$/, '');
  if (trimmed === '/api' || trimmed.endsWith('/api')) {
    return trimmed;
  }

  // Prevent missing /api when an origin-only URL like http://localhost:5000 is configured
  if (/^https?:\/\//i.test(trimmed)) {
    return `${trimmed}/api`;
  }

  return trimmed;
}

export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export async function checkApiHealth() {
  const { data } = await api.get('/health');
  return data;
}

export default api;
