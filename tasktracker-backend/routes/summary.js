const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const TimeLog = require('../models/TimeLog');
const auth = require('../middleware/auth');

router.use(auth);

// GET /api/summary/daily?date=YYYY-MM-DD  (defaults to today)
router.get('/daily', async (req, res) => {
  try {
    const dateParam = req.query.date;
    const targetDate = dateParam ? new Date(dateParam) : new Date();

    const dayStart = new Date(targetDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);

    // Time logs within the day
    const logs = await TimeLog.find({
      user: req.user._id,
      startedAt: { $gte: dayStart, $lte: dayEnd },
      endedAt: { $ne: null },
    }).populate('task', 'title status');

    // Tasks created today
    const tasksCreatedToday = await Task.find({
      user: req.user._id,
      createdAt: { $gte: dayStart, $lte: dayEnd },
    });

    // Aggregate: total time per task from logs
    const taskTimeMap = {};
    let totalSeconds = 0;
    for (const log of logs) {
      if (!log.task) continue;
      const id = log.task._id.toString();
      if (!taskTimeMap[id]) {
        taskTimeMap[id] = { task: log.task, seconds: 0 };
      }
      taskTimeMap[id].seconds += log.duration;
      totalSeconds += log.duration;
    }

    // All tasks that had time logged today
    const workedTasks = Object.values(taskTimeMap);

    // Task status breakdown
    const allUserTasks = await Task.find({ user: req.user._id });
    const statusBreakdown = {
      pending: allUserTasks.filter(t => t.status === 'pending').length,
      'in-progress': allUserTasks.filter(t => t.status === 'in-progress').length,
      completed: allUserTasks.filter(t => t.status === 'completed').length,
    };

    // Weekly summary (last 7 days) for bonus chart
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const weekLogs = await TimeLog.find({
      user: req.user._id,
      startedAt: { $gte: weekStart },
      endedAt: { $ne: null },
    });

    // Build daily seconds map for the week
    const weekMap = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split('T')[0];
      weekMap[key] = 0;
    }
    for (const log of weekLogs) {
      const key = log.startedAt.toISOString().split('T')[0];
      if (weekMap[key] !== undefined) weekMap[key] += log.duration;
    }

    res.json({
      date: dayStart.toISOString().split('T')[0],
      totalSeconds,
      workedTasks,
      tasksCreatedToday: tasksCreatedToday.length,
      statusBreakdown,
      weeklyData: Object.entries(weekMap).map(([date, seconds]) => ({ date, seconds })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to get summary.' });
  }
});

module.exports = router;
