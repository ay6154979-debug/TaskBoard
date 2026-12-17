import mongoose from 'mongoose';

const boardMemberSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['owner', 'member'],
      default: 'member',
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const boardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    accentColor: {
      type: String,
      default: '#4F46E5',
    },
    members: {
      type: [boardMemberSchema],
      default: [],
    },
  },
  { timestamps: true }
);

boardSchema.index({ 'members.userId': 1 });

export const Board = mongoose.model('Board', boardSchema);
