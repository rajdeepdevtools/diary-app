import { Schema, model, Document } from 'mongoose';

export interface IPayment extends Document {
  paymentId: string;
  customerId: Schema.Types.ObjectId;
  date: Date;
  amount: number;
  paymentMethod: 'Cash' | 'UPI' | 'Bank Transfer' | 'Other';
  transactionRef?: string;
  notes?: string;
  createdBy: Schema.Types.ObjectId;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    paymentId: { type: String, required: true, unique: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    date: { type: Date, required: true, index: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['Cash', 'UPI', 'Bank Transfer', 'Other'], required: true },
    transactionRef: { type: String },
    notes: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Payment = model<IPayment>('Payment', paymentSchema);
