import { api } from '../api/client';

export const loginUser = async ({ email, password }) => {
  const data = await api.post(
    '/authentication',
    { email, password },
    { auth: false }
  );

  if (typeof data === 'string') return data;
  if (data && typeof data.token === 'string') return data.token;

  throw new Error('El servidor no devolvió un token válido.');
};

export const registerUser = async ({ firstName, lastName, email, password }) =>
  api.post(
    '/User',
    { firstName, lastName, email, password },
    { auth: false }
  );

export const forgotPassword = async ({ email }) =>
  api.post(
    '/authentication/forgot-password',
    { email },
    { auth: false }
  );

export const resetPassword = async ({ token, newPassword }) =>
  api.post(
    '/authentication/reset-password',
    { token, newPassword },
    { auth: false }
  );
