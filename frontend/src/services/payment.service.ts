import API from './api';

export const createPayment = async (data: any) => {
  const response = await API.post('/payments', data);
  return response.data;
};

export const getPayments = async (params?: any) => {
  const response = await API.get('/payments', { params });
  return response.data;
};
