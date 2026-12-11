import mongoose, { Schema, type Model, type Document } from 'mongoose';

export interface ISubject extends Document {
  userId: string;
  name: string;
  code: string;
  createdAt: Date;
}

const SubjectSchema = new Schema<ISubject>(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    code: { type: String, default: '', trim: true, maxlength: 24 },
    createdAt: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Subject: Model<ISubject> =
  (mongoose.models.Subject as Model<ISubject>) ||
  mongoose.model<ISubject>('Subject', SubjectSchema);
