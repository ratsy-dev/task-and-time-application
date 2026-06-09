const express = require('express');
const router = express.Router();
const TimeLog = require('../models/TimeLog');
const auth = require('../middleware/auth');

router.use(auth);

// GET /api/timelogs — all logs for user, optionally filter by task
router.get('/', async (req, res) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.taskId) filter.task = req.query.taskId;

    const logs = await TimeLog.find(filter)
      .populate('task', 'title status')
      .sort({ startedAt: -1 })
      .limit(100);

    res.json({ logs });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch time logs.' });
  }
});

// DELETE /api/timelogs/:id
router.delete('/:id', async (req, res) => {
  try {
    const log = await TimeLog.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!log) return res.status(404).json({ message: 'Log not found.' });
    res.json({ message: 'Log deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete log.' });
  }
});

module.exports = router;
