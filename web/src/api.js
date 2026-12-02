const API_BASE = '/api';

export function getToken() {
  return localStorage.getItem('resmate_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('resmate_token', token);
  else localStorage.removeItem('resmate_token');
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({ success: false, message: 'Invalid server response' }));

  if (!res.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}
