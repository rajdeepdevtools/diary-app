import API from './api';

export const createExpense = async (data: any) => {
  const response = await API.post('/expenses', data);
  return response.data;
};

export const getExpenses = async (params?: any) => {
  const response = await API.get('/expenses', { params });
  return response.data;
};
