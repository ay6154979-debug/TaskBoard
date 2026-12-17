import mongoose from 'mongoose';

const deliverySchema = new mongoose.Schema(
  {
    event: { type: String, required: true },
    statusCode: { type: Number, default: 200 },
    success: { type: Boolean, default: true },
    payloadSummary: { type: String, default: '' },
    deliveredAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const webhookSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    secret: { type: String, default: '' },
    events: {
      type: [String],
      enum: ['pull_request', 'push'],
      default: ['pull_request'],
    },
    active: { type: Boolean, default: true },
    deliveries: { type: [deliverySchema], default: [] },
  },
  { timestamps: true }
);

export const Webhook = mongoose.model('Webhook', webhookSchema);
