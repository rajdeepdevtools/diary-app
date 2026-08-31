import API from './api';

export const getDailyReport = async (date?: string) => {
  const response = await API.get('/reports/daily', { params: { date } });
  return response.data;
};

export const getProfitLossReport = async (from?: string, to?: string) => {
  const response = await API.get('/reports/profit-loss', { params: { from, to } });
  return response.data;
};
