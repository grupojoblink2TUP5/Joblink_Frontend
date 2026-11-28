import { api } from '../api/client';

export const getAllCompanies = () => api.get('/Company');

export const getCompanyById = (id) => api.get(`/Company/${id}`);

export const createCompany = (companyData) => api.post('/Company', companyData);

export const updateCompany = (id, companyData) =>
  api.put(`/Company/${id}`, companyData);

export const uploadCompanyLogo = (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post(`/Company/${id}/logo`, formData);
};

export const deleteCompany = (id) => api.delete(`/Company/${id}`);

export const approveCompany = (id, adminId) =>
  api.patch(`/Company/${id}/approve`, { adminId });
