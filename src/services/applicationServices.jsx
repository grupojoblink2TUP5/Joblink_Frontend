import { api } from '../api/client';

export const getAllApplications = () => api.get('/Application');

export const getApplicationById = (id) => api.get(`/Application/${id}`);

export const getApplicationsByUser = (userId) =>
  api.get(`/Application/user/${userId}`);

export const getApplicationsByOffer = (offerId) =>
  api.get(`/Application/offer/${offerId}`);

export const getApplicationByUserAndOffer = (userId, offerId) =>
  api.get(`/Application/user/${userId}/offer/${offerId}`);

export const createApplication = (offerId) =>
  api.post('/Application', { offerId });

export const deleteApplication = (id) => api.delete(`/Application/${id}`);
