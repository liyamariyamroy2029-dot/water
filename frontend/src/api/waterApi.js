const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const { method = 'GET', body } = options;
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const isJson = (response.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }

  return data;
}

export const waterApi = {
  getSummary: (dateKey, days = 7) =>
    request(`/api/water/summary?date=${encodeURIComponent(dateKey)}&days=${days}`),
  createLog: (payload) =>
    request('/api/water/logs', { method: 'POST', body: payload }),
  updateLog: (id, payload) =>
    request(`/api/water/logs/${id}`, { method: 'PATCH', body: payload }),
  deleteLog: (id) =>
    request(`/api/water/logs/${id}`, { method: 'DELETE' }),
  updateGoal: (payload) =>
    request('/api/goals', { method: 'PUT', body: payload }),
};
