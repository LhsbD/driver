import api from './axios';

export const clockIn = () => api.post('/sessions/clock-in');
export const clockOut = () => api.post('/sessions/clock-out');
export const getActiveSession = () => api.get('/sessions/active');
export const getTodaySessions = () => api.get('/sessions/today');
export const getSessionsHistory = (params) => api.get('/sessions', { params });
