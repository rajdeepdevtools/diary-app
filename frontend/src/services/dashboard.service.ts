import API from './api';

export const getDashboardSummary = async (params?: { from?: string; to?: string }) => {
  const response = await API.get('/dashboard/summary', { params });
  return response.data;
};

export const getDashboardTrends = async (params?: { from?: string; to?: string }) => {
  const response = await API.get('/dashboard/trends', { params });
  return response.data;
};

export const getRecentTransactions = async () => {
  const response = await API.get('/dashboard/recent-transactions');
  return response.data;
};

export const getOutstandingCustomers = async () => {
  const response = await API.get('/dashboard/outstanding-customers');
  return response.data;
};

export const getExpenseAnalytics = async (params?: { from?: string; to?: string }) => {
  const response = await API.get('/dashboard/expense-analytics', { params });
  return response.data;
};

export const getDashboardInsights = async () => {
  const response = await API.get('/dashboard/insights');
  return response.data;
};
