import { api } from '../api/client';

export const getAllApplicationHistories = () => api.get('/ApplicationHistory');

export const getApplicationHistoryById = (id) =>
  api.get(`/ApplicationHistory/${id}`);

export const getApplicationHistoriesByApplication = (applicationId) =>
  api.get(`/ApplicationHistory/application/${applicationId}`);

export const createApplicationHistory = (applicationId, historyData) =>
  api.post(`/ApplicationHistory/application/${applicationId}`, historyData);

export const updateApplicationHistory = (id, historyData) =>
  api.put(`/ApplicationHistory/${id}`, historyData);

export const deleteApplicationHistory = (id) =>
  api.delete(`/ApplicationHistory/${id}`);
