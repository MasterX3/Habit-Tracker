const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || `Request failed with status ${res.status}`);
  }

  return data;
}

export async function fetchHabits(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });
  const qs = query.toString();
  return request(`/habits${qs ? `?${qs}` : ''}`);
}

export function createHabit(payload) {
  return request('/habits', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateHabit(id, payload) {
  return request(`/habits/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteHabit(id) {
  return request(`/habits/${id}`, {
    method: 'DELETE',
  });
}

export function setCheckIn(habitId, date, completed = true) {
  return request(`/habits/${habitId}/check-ins/${date}`, {
    method: 'PUT',
    body: JSON.stringify({ completed }),
  });
}

export function removeCheckIn(habitId, date) {
  return request(`/habits/${habitId}/check-ins/${date}`, {
    method: 'DELETE',
  });
}
