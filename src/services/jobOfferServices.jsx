import { api } from '../api/client';

export const getAllJobOffers = () => api.get('/job-offers');

export const getOpenJobOffers = () => api.get('/job-offers/open');

export const getJobOfferById = (id) => api.get(`/job-offers/${id}`);

export const getJobOffersByCompany = (companyId) =>
  api.get(`/job-offers/company/${companyId}`);

export const createJobOffer = (offerData) => api.post('/job-offers', offerData);

export const updateJobOffer = (id, offerData) =>
  api.put(`/job-offers/${id}`, offerData);

export const deleteJobOffer = (id) => api.delete(`/job-offers/${id}`);

export const closeJobOffer = (id) => api.patch(`/job-offers/${id}/close`);

export const pauseJobOffer = (id) => api.patch(`/job-offers/${id}/pause`);

export const reopenJobOffer = (id) => api.patch(`/job-offers/${id}/reopen`);
