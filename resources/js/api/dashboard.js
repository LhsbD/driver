import api from './axios';

export const getDashboard = () => api.get('/dashboard');
export const getDashboardWeek = () => api.get('/dashboard/week');
