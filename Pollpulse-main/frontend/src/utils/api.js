export const API_BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const parseJsonSafely = async (response) => {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch (err) {
    return { message: text };
  }
};

export const apiRequest = async (endpoint, { method = 'GET', body, token } = {}) => {
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${normalizedEndpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error('Unable to connect to backend API');
  }

  const data = await parseJsonSafely(response);
  if (!response.ok) {
    throw new Error(data?.message || 'Request failed');
  }

  return data;
};

export const getStoredToken = () => localStorage.getItem('token');

export const decodeTokenUserId = (token) => {
  if (!token) {
    return null;
  }

  try {
    const payloadSegment = token.split('.')[1];
    const base64 = payloadSegment
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(payloadSegment.length / 4) * 4, '=');
    const payload = JSON.parse(atob(base64));
    return payload?.id || null;
  } catch (err) {
    return null;
  }
};
