import { Schema, model, Document } from 'mongoose';

export interface IBusiness extends Document {
  businessName: string;
  ownerName: string;
  mobile: string;
  email?: string;
  address: string;
  logoUrl?: string;
  invoiceFooter?: string;
  gstNumber?: string;
  defaultCowRate: number;
  defaultBuffaloRate: number;
}

const businessSchema = new Schema<IBusiness>(
  {
    businessName: { type: String, required: true, default: 'ANUPRIYA SABAR DIARY & PANSHUAHAR KENDRA' },
    ownerName: { type: String, required: true, default: 'Anurudh Kumar' },
    mobile: { type: String, required: true, default: '8651693758' },
    email: { type: String },
    address: { type: String, required: true, default: 'Khanjahanpur, Near Petrol Tank, Manpur, Gaya - 823003, Bihar, India' },
    logoUrl: { type: String },
    invoiceFooter: { type: String, default: 'Thank you for your business. Anupriya Sabar Diary.' },
    gstNumber: { type: String },
    defaultCowRate: { type: Number, default: 45 },
    defaultBuffaloRate: { type: Number, default: 60 }
  },
  { timestamps: true }
);

export const Business = model<IBusiness>('Business', businessSchema);
