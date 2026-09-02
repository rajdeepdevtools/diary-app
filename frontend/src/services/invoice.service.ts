import API from './api';

export const createInvoice = async (data: any) => {
  const response = await API.post('/invoices', data);
  return response.data;
};

export const getInvoices = async (params?: any) => {
  const response = await API.get('/invoices', { params });
  return response.data;
};

export const getInvoiceById = async (id: string) => {
  const response = await API.get(`/invoices/${id}`);
  return response.data;
};

export const deleteInvoice = async (id: string) => {
  const response = await API.delete(`/invoices/${id}`);
  return response.data;
};
