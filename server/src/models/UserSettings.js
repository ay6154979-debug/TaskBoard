import mongoose from 'mongoose';

const userSettingsSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    githubUsername: { type: String, default: '' },
    githubToken: { type: String, default: '' },
    ollamaUrl: { type: String, default: 'http://127.0.0.1:11434' },
    ollamaModel: { type: String, default: 'qwen2.5-coder:7b' },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    notifyOnCritical: { type: Boolean, default: true },
    notifyOnPR: { type: Boolean, default: true },
    apiKey: { type: String, default: '' },
  },
  { timestamps: true }
);

export const UserSettings = mongoose.model('UserSettings', userSettingsSchema);
