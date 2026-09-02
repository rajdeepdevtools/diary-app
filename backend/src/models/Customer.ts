import { Schema, model, Document } from 'mongoose';

export interface ICustomer extends Document {
  customerId: string;
  name: string;
  mobile: string;
  address: string;
  email?: string;
  milkType: 'Cow' | 'Buffalo' | 'Both';
  cowRate: number;
  buffaloRate: number;
  joiningDate: Date;
  status: 'Active' | 'Inactive';
  openingBalance: number;
  outstandingBalance: number;
  isDeleted: boolean;
  notes?: string;
}

const customerSchema = new Schema<ICustomer>(
  {
    customerId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, index: true },
    mobile: { type: String, required: true, index: true },
    address: { type: String, required: true },
    email: { type: String },
    milkType: { type: String, enum: ['Cow', 'Buffalo', 'Both'], required: true },
    cowRate: { type: Number, required: true, default: 0 },
    buffaloRate: { type: Number, required: true, default: 0 },
    joiningDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    openingBalance: { type: Number, default: 0 },
    outstandingBalance: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Customer = model<ICustomer>('Customer', customerSchema);
