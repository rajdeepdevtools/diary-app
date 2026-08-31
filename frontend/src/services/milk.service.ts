import API from './api';

export const createMilkEntry = async (data: any) => {
  const response = await API.post('/milk', data);
  return response.data;
};

export const bulkMilkEntry = async (data: { date: string; shift: string; entries: any[] }) => {
  const response = await API.post('/milk/bulk', data);
  return response.data;
};

export const getMilkEntries = async (params?: any) => {
  const response = await API.get('/milk', { params });
  return response.data;
};
