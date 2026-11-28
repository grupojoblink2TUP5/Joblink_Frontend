export const API_BASE = import.meta.env.VITE_API_URL || '/api';

const TOKEN_KEY = 'token';
const USER_KEY = 'joblink_user';

const getToken = () => localStorage.getItem(TOKEN_KEY);

const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

const parseResponse = async (res) => {
  if (res.status === 204) return null;

  const contentType = res.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }

  const text = await res.text();
  return text || null;
};

const getErrorMessage = (data, status) => {
  if (typeof data === 'string' && data.trim()) return data;
  return (
    data?.detail ||
    data?.title ||
    data?.message ||
    data?.errors?.join?.(', ') ||
    `Error ${status}`
  );
};

export const apiRequest = async (path, options = {}) => {
  const { method = 'GET', body, headers = {}, auth = true } = options;
  const finalHeaders = { ...headers };

  if (auth) {
    const token = getToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let payload = body;

  if (body !== undefined && body !== null && !(body instanceof FormData)) {
    finalHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: finalHeaders,
    body: payload,
  });

  const data = await parseResponse(res);

  if (!res.ok) {
    if (res.status === 401 && auth) {
      clearSession();
      window.dispatchEvent(new Event('joblink:unauthorized'));
    }

    const error = new Error(getErrorMessage(data, res.status));
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
};

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
};

export { clearSession };
