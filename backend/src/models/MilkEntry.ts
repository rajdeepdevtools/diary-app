import { Schema, model, Document } from 'mongoose';

export interface IMilkEntry extends Document {
  date: Date;
  customerId: Schema.Types.ObjectId;
  milkType: 'Cow' | 'Buffalo';
  quantity: number;
  rate: number;
  amount: number;
  shift: 'Morning' | 'Evening';
  notes?: string;
  isDeleted: boolean;
  createdBy: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const milkEntrySchema = new Schema<IMilkEntry>(
  {
    date: { type: Date, required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    milkType: { type: String, enum: ['Cow', 'Buffalo'], required: true, index: true },
    quantity: { type: Number, required: true },
    rate: { type: Number, required: true },
    amount: { type: Number, required: true },
    shift: { type: String, enum: ['Morning', 'Evening'], required: true },
    notes: { type: String },
    isDeleted: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

export const MilkEntry = model<IMilkEntry>('MilkEntry', milkEntrySchema);
