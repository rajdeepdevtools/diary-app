import api from './api';

export interface SaleItem {
  itemName: string;
  category: 'Cattle Feed (Panshuahar)' | 'Milk Products' | 'Dairy Sweets / Ghee' | 'General';
  quantity: number;
  unit: 'Bags' | 'Kg' | 'Litres' | 'Pcs' | 'Packets';
  rate: number;
  amount: number;
}

export interface SaleRecord {
  _id: string;
  invoiceNumber: string;
  date: string;
  customerId?: {
    _id: string;
    customerId: string;
    name: string;
    mobile?: string;
    address?: string;
  };
  customerName: string;
  customerMobile?: string;
  items: SaleItem[];
  totalAmount: number;
  paymentMode: 'Cash' | 'UPI' | 'Credit / Khata' | 'Bank Transfer';
  paymentStatus: 'Paid' | 'Unpaid (Khata)';
  notes?: string;
  createdAt: string;
}

export interface CreateSalePayload {
  customerId?: string;
  customerName?: string;
  customerMobile?: string;
  items: Array<{
    itemName: string;
    category?: string;
    quantity: number;
    unit?: string;
    rate: number;
  }>;
  paymentMode: 'Cash' | 'UPI' | 'Credit / Khata' | 'Bank Transfer';
  date?: string;
  notes?: string;
}

export const getSales = async (params?: {
  customerId?: string;
  paymentMode?: string;
  paymentStatus?: string;
  from?: string;
  to?: string;
}) => {
  const res = await api.get<{ success: boolean; data: SaleRecord[] }>('/sales', { params });
  return res.data;
};

export const createSale = async (payload: CreateSalePayload) => {
  const res = await api.post<{ success: boolean; data: SaleRecord; message: string }>('/sales', payload);
  return res.data;
};

export const deleteSale = async (id: string) => {
  const res = await api.delete<{ success: boolean; message: string }>(`/sales/${id}`);
  return res.data;
};
