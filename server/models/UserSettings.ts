import mongoose, { Schema, type Model, type Document } from 'mongoose';

export interface IUserSettings extends Document {
  userId: string;
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  dailyGoalMinutes: number;
  soundEnabled: boolean;
}

const UserSettingsSchema = new Schema<IUserSettings>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    focusDuration: { type: Number, default: 25, min: 1, max: 120 },
    shortBreakDuration: { type: Number, default: 5, min: 1, max: 30 },
    longBreakDuration: { type: Number, default: 15, min: 5, max: 60 },
    dailyGoalMinutes: { type: Number, default: 120, min: 15, max: 600 },
    soundEnabled: { type: Boolean, default: true },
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

export const UserSettings: Model<IUserSettings> =
  (mongoose.models.UserSettings as Model<IUserSettings>) ||
  mongoose.model<IUserSettings>('UserSettings', UserSettingsSchema);
