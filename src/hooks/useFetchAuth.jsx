import { api } from '../api/client';

export const useFetchAuth = () => {
  const fetchAuth = (path, options = {}) => api.get(path, options);

  return { fetchAuth };
};
