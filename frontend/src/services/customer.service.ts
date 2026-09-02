import API from './api';

export interface Customer {
  _id: string;
  customerId: string;
  name: string;
  mobile?: string;
  address?: string;
  defaultMilkType?: 'Cow' | 'Buffalo';
  defaultRate?: number;
  openingBalance?: number;
  outstandingBalance?: number;
}

export const getCustomers = async (params?: any) => {
  const response = await API.get('/customers', { params });
  return response.data;
};

export const getCustomerById = async (id: string) => {
  const response = await API.get(`/customers/${id}`);
  return response.data;
};

export const createCustomer = async (data: any) => {
  const response = await API.post('/customers', data);
  return response.data;
};

export const updateCustomer = async (id: string, data: any) => {
  const response = await API.put(`/customers/${id}`, data);
  return response.data;
};

export const deleteCustomer = async (id: string) => {
  const response = await API.delete(`/customers/${id}`);
  return response.data;
};

export const getCustomerLedger = async (id: string, params?: { from?: string; to?: string }) => {
  const response = await API.get(`/customers/${id}/ledger`, { params });
  return response.data;
};
