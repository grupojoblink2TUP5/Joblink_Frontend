import { api } from '../api/client';

export const getAllUsers = () => api.get('/User');

export const getUserById = (id) => api.get(`/User/${id}`);

export const checkEmailExists = (email, excludeUserId) => {
  const params = new URLSearchParams({ email });
  if (excludeUserId) params.set('excludeUserId', excludeUserId);
  return api.get(`/User/email-exists?${params.toString()}`);
};

export const createUser = (userData) => api.post('/User', userData);

export const updateUser = (id, userData) => api.put(`/User/${id}`, userData);

export const updateUserPassword = (id, password) =>
  api.patch(`/User/${id}/password`, { password });

export const activateUser = (id) => api.patch(`/User/${id}/activate`);

export const deactivateUser = (id) => api.patch(`/User/${id}/deactivate`);

export const updateUserRole = (id, role) => api.patch(`/User/${id}/role`, { role });
