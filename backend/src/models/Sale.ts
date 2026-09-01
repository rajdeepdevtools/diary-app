import mongoose, { Document, Schema } from 'mongoose';

export interface ISaleItem {
  itemName: string;
  category: 'Cattle Feed (Panshuahar)' | 'Milk Products' | 'Dairy Sweets / Ghee' | 'General';
  quantity: number;
  unit: 'Bags' | 'Kg' | 'Litres' | 'Pcs' | 'Packets';
  rate: number;
  amount: number;
}

export interface ISale extends Document {
  invoiceNumber: string;
  date: Date;
  customerId?: mongoose.Types.ObjectId;
  customerName: string;
  customerMobile?: string;
  items: ISaleItem[];
  totalAmount: number;
  paymentMode: 'Cash' | 'UPI' | 'Credit / Khata' | 'Bank Transfer';
  paymentStatus: 'Paid' | 'Unpaid (Khata)';
  notes?: string;
  isDeleted: boolean;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const SaleItemSchema = new Schema({
  itemName: { type: String, required: true },
  category: {
    type: String,
    enum: ['Cattle Feed (Panshuahar)', 'Milk Products', 'Dairy Sweets / Ghee', 'General'],
    default: 'Cattle Feed (Panshuahar)'
  },
  quantity: { type: Number, required: true, min: 0.1 },
  unit: {
    type: String,
    enum: ['Bags', 'Kg', 'Litres', 'Pcs', 'Packets'],
    default: 'Bags'
  },
  rate: { type: Number, required: true, min: 0 },
  amount: { type: Number, required: true, min: 0 }
});

const SaleSchema: Schema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    date: { type: Date, required: true, default: Date.now },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    customerName: { type: String, required: true },
    customerMobile: { type: String },
    items: [SaleItemSchema],
    totalAmount: { type: Number, required: true },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Credit / Khata', 'Bank Transfer'],
      default: 'Cash'
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Unpaid (Khata)'],
      default: 'Paid'
    },
    notes: { type: String },
    isDeleted: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

export const Sale = mongoose.model<ISale>('Sale', SaleSchema);
