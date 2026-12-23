// All API addresses the frontend uses, in one place.
import { api } from './api';

export const authService = {
  me: () => api.get('/auth/me'),
  login: (details) => api.post('/auth/login', details),
  logout: () => api.post('/auth/logout'),
};

export const dashboardService = {
  get: () => api.get('/dashboard'),
  services: () => api.get('/services'),
};

export const sourceService = {
  list: (params) => api.get('/sources', params),
  create: (source) => api.post('/sources', source),
  update: (id, source) => api.put(`/sources/${id}`, source),
  setActive: (id, isActive) => api.patch(`/sources/${id}/active`, { isActive }),
};

export const postService = {
  list: (params) => api.get('/posts', params),
  create: (post) => api.post('/posts', post),
  rewrite: (id, tone) => api.post(`/posts/${id}/rewrites`, { tone }),
  collectNow: () => api.post('/collections'),
};

export const reviewService = {
  list: (params) => api.get('/rewrites', params),
  calendar: (from, to) => api.get('/rewrites/calendar', { from: from.toISOString(), to: to.toISOString() }),
  get: (id) => api.get(`/rewrites/${id}`),
  save: (id, content) => api.put(`/rewrites/${id}`, content),
  approve: (id, details) => api.post(`/rewrites/${id}/approve`, details),
  reject: (id, details) => api.post(`/rewrites/${id}/reject`, details),
  publish: (id, details) => api.post(`/rewrites/${id}/publish`, details),
  schedule: (id, details) => api.put(`/rewrites/${id}/schedule`, details),
};

export const destinationService = {
  list: () => api.get('/destinations'),
  setActive: (id, isActive) => api.patch(`/destinations/${id}/active`, { isActive }),
  connect: (kind) => api.get('/linkedin/connect', { kind }),
};

export const historyService = {
  list: (type, params) => api.get(`/history/${type}`, params),
};

export const userService = {
  list: () => api.get('/users'),
  create: (user) => api.post('/users', user),
  update: (id, changes) => api.patch(`/users/${id}`, changes),
};
