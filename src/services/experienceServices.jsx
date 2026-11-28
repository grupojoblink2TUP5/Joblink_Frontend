import { api } from '../api/client';

export const getAllExperiences = () => api.get('/Experience');

export const getExperienceById = (id) => api.get(`/Experience/${id}`);

export const getExperiencesByUser = (userId) =>
  api.get(`/Experience/user/${userId}`);

export const createExperience = (experienceData) =>
  api.post('/Experience', experienceData);

export const updateExperience = (id, experienceData) =>
  api.put(`/Experience/${id}`, experienceData);

export const deleteExperience = (id) => api.delete(`/Experience/${id}`);
