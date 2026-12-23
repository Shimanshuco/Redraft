const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(status, { message, code, fields } = {}) {
    super(message || 'The server could not be reached. Check that the backend is running.');
    this.status = status;
    this.code = code;
    this.fields = fields || {};
  }
}

function toQuery(params = {}) {
  const used = Object.entries(params).filter(([, value]) => value !== '' && value != null);
  return used.length ? `?${new URLSearchParams(used)}` : '';
}

async function request(method, path, { body, params } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${toQuery(params)}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0);
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (response.ok && data) return data;

  // The session ended: AuthContext listens for this and shows the sign in page
  if (response.status === 401 && path !== '/auth/login') window.dispatchEvent(new Event('session-ended'));
  throw new ApiError(response.status, data?.error);
}

export const api = {
  get: (path, params) => request('GET', path, { params }),
  post: (path, body = {}) => request('POST', path, { body }),
  put: (path, body) => request('PUT', path, { body }),
  patch: (path, body) => request('PATCH', path, { body }),
};
