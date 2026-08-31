import { Schema, model, Document } from 'mongoose';

export interface IDailyClosing extends Document {
  date: Date;
  totalMilkCollected: number;
  totalMilkValue: number;
  cashCollection: number;
  upiCollection: number;
  bankCollection: number;
  totalExpenses: number;
  netCashPosition: number;
  outstandingGenerated: number;
  closedBy: Schema.Types.ObjectId;
  isClosed: boolean;
}

const dailyClosingSchema = new Schema<IDailyClosing>(
  {
    date: { type: Date, required: true, unique: true, index: true },
    totalMilkCollected: { type: Number, required: true },
    totalMilkValue: { type: Number, required: true },
    cashCollection: { type: Number, required: true },
    upiCollection: { type: Number, required: true },
    bankCollection: { type: Number, required: true },
    totalExpenses: { type: Number, required: true },
    netCashPosition: { type: Number, required: true },
    outstandingGenerated: { type: Number, required: true },
    closedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isClosed: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const DailyClosing = model<IDailyClosing>('DailyClosing', dailyClosingSchema);
