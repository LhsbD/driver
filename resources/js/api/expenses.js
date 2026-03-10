import api from './axios';

export const getExpenses = (params) => api.get('/expenses', { params });
export const createExpense = (data) => api.post('/expenses', data);
export const updateExpense = (id, data) => api.put(`/expenses/${id}`, data);
export const deleteExpense = (id) => api.delete(`/expenses/${id}`);
export const getExpense = (id) => api.get(`/expenses/${id}`);
export const getTodayExpenses = () => api.get('/expenses/today');
export const getCategories = () => api.get('/expenses/categories');
