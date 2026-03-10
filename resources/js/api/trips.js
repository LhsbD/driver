import api from './axios';

export const getTrips = (params) => api.get('/trips', { params });
export const createTrip = (data) => api.post('/trips', data);
export const updateTrip = (id, data) => api.put(`/trips/${id}`, data);
export const deleteTrip = (id) => api.delete(`/trips/${id}`);
export const getTrip = (id) => api.get(`/trips/${id}`);
export const getTodayTrips = () => api.get('/trips/today');
