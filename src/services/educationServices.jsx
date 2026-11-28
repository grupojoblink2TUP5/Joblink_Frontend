import { api } from '../api/client';

export const getAllEducations = () => api.get('/Education');

export const getEducationById = (id) => api.get(`/Education/${id}`);

export const getEducationsByUser = (userId) => api.get(`/Education/user/${userId}`);

export const createEducation = (educationData) =>
  api.post('/Education', educationData);

export const updateEducation = (id, educationData) =>
  api.put(`/Education/${id}`, educationData);

export const deleteEducation = (id) => api.delete(`/Education/${id}`);
