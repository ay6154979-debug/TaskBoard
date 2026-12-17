import mongoose from 'mongoose';

const evaluationRunSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    modelName: { type: String, default: 'AutoReview-MultiAgent-v2' },
    totalCases: { type: Number, required: true },
    passedCases: { type: Number, required: true },
    failedCases: { type: Number, required: true },
    precision: { type: Number, required: true },
    recall: { type: Number, required: true },
    f1Score: { type: Number, required: true },
    accuracy: { type: Number, required: true },
    falsePositiveRate: { type: Number, required: true },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const EvaluationRun = mongoose.model('EvaluationRun', evaluationRunSchema);
