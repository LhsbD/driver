import api from './axios';

export const getDailyAnalytics = (date) =>
    api.get('/analytics/daily', { params: { date } });
export const getWeeklyAnalytics = (week) =>
    api.get('/analytics/weekly', { params: { week } });
export const getMonthlyAnalytics = (month, year) =>
    api.get('/analytics/monthly', { params: { month, year } });
export const getAllTimeStats = () => api.get('/analytics/all-time');
export const getExpenseBreakdown = (startDate, endDate) =>
    api.get('/analytics/expense-breakdown', {
        params: { start_date: startDate, end_date: endDate },
    });
export const getEarningsTrend = (days = 30) =>
    api.get('/analytics/earnings-trend', { params: { days } });
