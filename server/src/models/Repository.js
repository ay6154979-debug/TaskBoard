import mongoose from 'mongoose';

const repositorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    owner: { type: String, required: true, trim: true },
    url: { type: String, default: '' },
    description: { type: String, default: '' },
    language: { type: String, default: 'JavaScript' },
    defaultBranch: { type: String, default: 'main' },
    branches: { type: [String], default: ['main'] },
    stars: { type: Number, default: 0 },
    openPRs: { type: Number, default: 0 },
    isPrivate: { type: Boolean, default: false },
    lastSyncedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Repository = mongoose.model('Repository', repositorySchema);
