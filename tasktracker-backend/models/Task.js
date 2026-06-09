const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  rawInput: { type: String, trim: true },   // original user natural language input
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending',
  },
  aiGenerated: { type: Boolean, default: false },
  totalTime: { type: Number, default: 0 },  // total seconds tracked (computed + stored for perf)
  activeSession: {                           // null if not currently tracking
    startedAt: { type: Date, default: null },
  },
}, { timestamps: true });

// Index for faster user-scoped queries
taskSchema.index({ user: 1, createdAt: -1 });
taskSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Task', taskSchema);
