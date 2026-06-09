const mongoose = require('mongoose');

const timeLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  startedAt: { type: Date, required: true },
  endedAt: { type: Date, default: null },
  duration: { type: Number, default: 0 },   // seconds; 0 if session still active
}, { timestamps: true });

timeLogSchema.index({ user: 1, startedAt: -1 });
timeLogSchema.index({ task: 1 });

module.exports = mongoose.model('TimeLog', timeLogSchema);
