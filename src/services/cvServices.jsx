import { api } from '../api/client';

export const uploadCv = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/cv', formData);
};

export const getCvByUser = (userId) => api.get(`/cv/${userId}`);

export const deleteCv = () => api.delete('/cv');

export const uploadImage = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/files/upload-image', formData);
};

export const uploadDocument = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/files/upload-document', formData);
};
