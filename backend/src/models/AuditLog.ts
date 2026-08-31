import { Schema, model, Document } from 'mongoose';

export interface IAuditLog extends Document {
  user: Schema.Types.ObjectId;
  action: string;
  entity: string;
  entityId: string;
  details: string;
  timestamp: Date;
}

const auditLogSchema = new Schema<IAuditLog>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entityId: { type: String, required: true },
  details: { type: String },
  timestamp: { type: Date, default: Date.now }
});

export const AuditLog = model<IAuditLog>('AuditLog', auditLogSchema);
