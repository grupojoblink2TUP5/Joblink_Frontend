import { api } from '../api/client';

export const NOTIFICATIONS_CHANGED_EVENT = 'joblink:notifications:changed';

export const getAllNotifications = () => api.get('/Notification');

export const getMyNotifications = () => api.get('/Notification/me');

export const getNotificationById = (id) => api.get(`/Notification/${id}`);

export const getNotificationsByUser = (userId) =>
  api.get(`/Notification/user/${userId}`);

export const getUnreadNotificationCount = async () => {
  const data = await api.get('/Notification/me/unread-count');
  if (typeof data === 'number') return data;
  return Number(data?.count ?? 0);
};

export const createNotification = (notificationData) =>
  api.post('/Notification', notificationData);

export const updateNotification = (id, notificationData) =>
  api.put(`/Notification/${id}`, notificationData);

export const markNotificationAsRead = (id) =>
  api.patch(`/Notification/${id}/read`);

export const markAllNotificationsAsRead = () =>
  api.patch('/Notification/read-all');

export const deleteNotification = (id) => api.delete(`/Notification/${id}`);
