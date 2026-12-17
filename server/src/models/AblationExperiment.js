import mongoose from 'mongoose';

const ablationExperimentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    agentsEnabled: { type: [String], required: true },
    accuracy: { type: Number, required: true },
    falsePositiveRate: { type: Number, required: true },
    executionTimeMs: { type: Number, required: true },
    findingsCount: { type: Number, required: true },
  },
  { timestamps: true }
);

export const AblationExperiment = mongoose.model('AblationExperiment', ablationExperimentSchema);
