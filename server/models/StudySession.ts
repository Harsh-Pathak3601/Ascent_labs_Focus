import mongoose, { Schema, type Model, type Document } from 'mongoose';

export type SessionType = 'focus' | 'shortBreak' | 'longBreak';

export interface IStudySession extends Document {
  userId: string;
  subjectId: string;
  sessionType: SessionType;
  duration: number;
  startedAt: Date;
  completedAt: Date;
  completed: boolean;
  clientSessionKey?: string;
}

const StudySessionSchema = new Schema<IStudySession>(
  {
    userId: { type: String, required: true, index: true },
    subjectId: { type: String, default: '' },
    sessionType: {
      type: String,
      enum: ['focus', 'shortBreak', 'longBreak'],
      required: true,
    },
    duration: { type: Number, required: true, min: 1, max: 240 },
    startedAt: { type: Date, required: true },
    completedAt: { type: Date, required: true },
    completed: { type: Boolean, default: true },
    clientSessionKey: { type: String, required: false },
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

StudySessionSchema.index({ userId: 1, completedAt: -1 });
StudySessionSchema.index(
  { userId: 1, clientSessionKey: 1 },
  { unique: true, sparse: true }
);

export const StudySession: Model<IStudySession> =
  (mongoose.models.StudySession as Model<IStudySession>) ||
  mongoose.model<IStudySession>('StudySession', StudySessionSchema);
