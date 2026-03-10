import api from './axios';

export const getTargets = (params) => api.get('/targets', { params });
export const setTarget = (data) => api.post('/targets/set', data);
export const updateDefaultTarget = (amount) =>
    api.post('/targets/default', { default_daily_target: amount });
export const getTodayTarget = () => api.get('/targets/today');
