import mongoose from 'mongoose';

const findingSchema = new mongoose.Schema(
  {
    agent: {
      type: String,
      enum: ['Security Agent', 'Logic Agent', 'Performance Agent', 'Quality Agent'],
      required: true,
    },
    severity: {
      type: String,
      enum: ['Critical', 'High', 'Medium', 'Low'],
      default: 'Medium',
    },
    category: { type: String, default: 'Code Quality' },
    title: { type: String, required: true },
    explanation: { type: String, required: true },
    file: { type: String, default: 'src/index.js' },
    line: { type: Number, default: 1 },
    originalCode: { type: String, default: '' },
    correctedCode: { type: String, default: '' },
    confidence: { type: Number, min: 0, max: 100, default: 88 },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  { _id: true }
);

const agentStepSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Processing', 'Completed', 'Failed'],
      default: 'Pending',
    },
    durationMs: { type: Number, default: 0 },
    findingsCount: { type: Number, default: 0 },
    logs: { type: [String], default: [] },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    repositoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository', default: null },
    repositoryName: { type: String, required: true },
    prNumber: { type: String, required: true },
    branch: { type: String, default: 'main' },
    language: { type: String, default: 'JavaScript' },
    status: {
      type: String,
      enum: ['Pending', 'Processing', 'Completed', 'Failed'],
      default: 'Completed',
    },
    summary: { type: String, default: '' },
    sourceCode: { type: String, default: '' },
    totalDurationMs: { type: Number, default: 0 },
    aiAccuracy: { type: Number, default: 94.2 },
    findings: { type: [findingSchema], default: [] },
    pipelineSteps: { type: [agentStepSchema], default: [] },
  },
  { timestamps: true }
);

export const Review = mongoose.model('Review', reviewSchema);
