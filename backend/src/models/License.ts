import mongoose, { Document, Schema } from 'mongoose';

export interface ILicense extends Document {
  licenseKey: string;
  clientName: string;
  clientMobile: string;
  planType: 'Trial' | 'Monthly' | 'Yearly' | 'Lifetime';
  startDate: Date;
  expiryDate: Date;
  instanceId: string;
  isActive: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LicenseSchema: Schema = new Schema(
  {
    licenseKey: { type: String, required: true, unique: true },
    clientName: { type: String, required: true, default: 'Anupriya Sabar Dairy' },
    clientMobile: { type: String, required: true, default: '+917301232069' },
    planType: {
      type: String,
      enum: ['Trial', 'Monthly', 'Yearly', 'Lifetime'],
      default: 'Trial'
    },
    startDate: { type: Date, required: true, default: Date.now },
    expiryDate: { type: Date, required: true },
    instanceId: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    notes: { type: String, default: '10-Day Free Trial Auto-Initialized' }
  },
  { timestamps: true }
);

export const License = mongoose.model<ILicense>('License', LicenseSchema);
