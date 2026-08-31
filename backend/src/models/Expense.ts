import { Schema, model, Document } from 'mongoose';

export interface IExpense extends Document {
  expenseId: string;
  date: Date;
  category: 'Feed' | 'Electricity' | 'Rent' | 'Salary' | 'Transport' | 'Maintenance' | 'Equipment' | 'Other';
  amount: number;
  paymentMethod: 'Cash' | 'UPI' | 'Bank Transfer' | 'Other';
  description: string;
  createdBy: Schema.Types.ObjectId;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    expenseId: { type: String, required: true, unique: true, index: true },
    date: { type: Date, required: true, index: true },
    category: { 
      type: String, 
      enum: ['Feed', 'Electricity', 'Rent', 'Salary', 'Transport', 'Maintenance', 'Equipment', 'Other'], 
      required: true, 
      index: true 
    },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['Cash', 'UPI', 'Bank Transfer', 'Other'], required: true },
    description: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Expense = model<IExpense>('Expense', expenseSchema);
