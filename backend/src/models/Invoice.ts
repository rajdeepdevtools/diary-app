import { Schema, model, Document } from 'mongoose';

export interface IInvoice extends Document {
  invoiceNumber: string;
  customerId: Schema.Types.ObjectId;
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
  totalQuantity: number;
  totalAmount: number;
  previousOutstanding: number;
  finalBalance: number;
  isPaid: boolean;
  notes?: string;
}

const invoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    billingPeriodStart: { type: Date, required: true },
    billingPeriodEnd: { type: Date, required: true },
    totalQuantity: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    previousOutstanding: { type: Number, required: true },
    finalBalance: { type: Number, required: true },
    isPaid: { type: Boolean, default: false },
    notes: { type: String }
  },
  { timestamps: true }
);

export const Invoice = model<IInvoice>('Invoice', invoiceSchema);
