const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const TimeLog = require('../models/TimeLog');
const auth = require('../middleware/auth');

// All routes protected
router.use(auth);

// GET /api/tasks — list all tasks for logged-in user
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tasks.' });
  }
});

// POST /api/tasks — create a new task
router.post('/', [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('status').optional().isIn(['pending', 'in-progress', 'completed']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { title, description, rawInput, status, aiGenerated } = req.body;
    const task = await Task.create({
      user: req.user._id,
      title,
      description: description || '',
      rawInput: rawInput || '',
      status: status || 'pending',
      aiGenerated: aiGenerated || false,
    });
    res.status(201).json({ task });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create task.' });
  }
});

// GET /api/tasks/:id
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch task.' });
  }
});

// PATCH /api/tasks/:id — update task
router.patch('/:id', [
  body('status').optional().isIn(['pending', 'in-progress', 'completed']),
  body('title').optional().trim().notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const allowed = ['title', 'description', 'status'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update task.' });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    // Cascade delete time logs
    await TimeLog.deleteMany({ task: req.params.id });
    res.json({ message: 'Task deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete task.' });
  }
});

// POST /api/tasks/:id/start — start time tracking
router.post('/:id/start', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    if (task.activeSession?.startedAt) {
      return res.status(409).json({ message: 'Timer already running for this task.' });
    }

    // Check no other task is being tracked
    const activeTask = await Task.findOne({ user: req.user._id, 'activeSession.startedAt': { $ne: null } });
    if (activeTask) {
      return res.status(409).json({ message: `Stop tracking "${activeTask.title}" first.`, activeTaskId: activeTask._id });
    }

    const startedAt = new Date();
    task.activeSession = { startedAt };
    task.status = 'in-progress';
    await task.save();

    // Create time log entry
    const log = await TimeLog.create({ user: req.user._id, task: task._id, startedAt });

    res.json({ task, logId: log._id, startedAt });
  } catch (err) {
    res.status(500).json({ message: 'Failed to start timer.' });
  }
});

// POST /api/tasks/:id/stop — stop time tracking
router.post('/:id/stop', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    if (!task.activeSession?.startedAt) {
      return res.status(409).json({ message: 'No active timer for this task.' });
    }

    const endedAt = new Date();
    const duration = Math.round((endedAt - task.activeSession.startedAt) / 1000); // seconds

    // Update time log
    await TimeLog.findOneAndUpdate(
      { task: task._id, user: req.user._id, endedAt: null },
      { endedAt, duration },
      { sort: { startedAt: -1 } }
    );

    // Update task total time and clear active session
    task.totalTime = (task.totalTime || 0) + duration;
    task.activeSession = { startedAt: null };
    await task.save();

    res.json({ task, sessionDuration: duration });
  } catch (err) {
    res.status(500).json({ message: 'Failed to stop timer.' });
  }
});

module.exports = router;
