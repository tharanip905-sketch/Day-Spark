const { validationResult } = require('express-validator');
const Task = require('../models/Task');
const { seedSampleTasksForUser } = require('../seed/seedData');

const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
    return false;
  }
  return true;
}

function isSameDay(dateA, dateB) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function toDayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

exports.getTasks = async (req, res, next) => {
  try {
    const {
      search = '',
      priority = 'all',
      status = 'all',
      sortBy = 'dueDate',
      order = 'asc',
    } = req.query;

    const query = { user: req.user._id };

    if (priority && priority !== 'all' && ['High', 'Medium', 'Low'].includes(priority)) {
      query.priority = priority;
    }

    if (status === 'completed') {
      query.completed = true;
    } else if (status === 'pending') {
      query.completed = false;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    let tasks = await Task.find(query).lean();

    const dir = order === 'desc' ? -1 : 1;
    tasks.sort((a, b) => {
      if (sortBy === 'priority') {
        return (PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]) * dir;
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title) * dir;
      }
      if (sortBy === 'createdAt') {
        return (new Date(a.createdAt) - new Date(b.createdAt)) * dir;
      }
      // Default dueDate: tasks without due dates go last
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return (new Date(a.dueDate) - new Date(b.dueDate)) * dir;
    });

    res.json({ tasks });
  } catch (err) {
    next(err);
  }
};

exports.createTask = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { title, description, priority, category, dueDate, completed } = req.body;
    const isCompleted = Boolean(completed);

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'Medium',
      category: category ? category.trim() : 'Work',
      dueDate: dueDate ? new Date(dueDate) : null,
      completed: isCompleted,
      completedAt: isCompleted ? new Date() : null,
    });

    res.status(201).json({ message: 'Task created.', task });
  } catch (err) {
    next(err);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const { title, description, priority, category, dueDate, completed } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (priority !== undefined) task.priority = priority;
    if (category !== undefined) task.category = category.trim() || 'Work';
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;

    if (completed !== undefined) {
      const nextCompleted = Boolean(completed);
      if (nextCompleted !== task.completed) {
        task.completed = nextCompleted;
        task.completedAt = nextCompleted ? new Date() : null;
      }
    }

    await task.save();
    res.json({ message: 'Task updated.', task });
  } catch (err) {
    next(err);
  }
};

exports.toggleTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date() : null;
    await task.save();

    res.json({ message: 'Task status updated.', task });
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    res.json({ message: 'Task deleted.', id: req.params.id });
  } catch (err) {
    next(err);
  }
};

exports.getStats = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).lean();
    const now = new Date();

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    const todayTasksList = tasks.filter(
      (t) => t.dueDate && isSameDay(new Date(t.dueDate), now)
    );
    const todayTasks = todayTasksList.length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const priorityBreakdown = {
      High: {
        total: tasks.filter((t) => t.priority === 'High').length,
        completed: tasks.filter((t) => t.priority === 'High' && t.completed).length,
        pending: tasks.filter((t) => t.priority === 'High' && !t.completed).length,
      },
      Medium: {
        total: tasks.filter((t) => t.priority === 'Medium').length,
        completed: tasks.filter((t) => t.priority === 'Medium' && t.completed).length,
        pending: tasks.filter((t) => t.priority === 'Medium' && !t.completed).length,
      },
      Low: {
        total: tasks.filter((t) => t.priority === 'Low').length,
        completed: tasks.filter((t) => t.priority === 'Low' && t.completed).length,
        pending: tasks.filter((t) => t.priority === 'Low' && !t.completed).length,
      },
    };

    // Build last 7 days productivity chart data
    const weeklyStats = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now);
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const dayKey = toDayKey(day);
      const label = day.toLocaleDateString('en-US', { weekday: 'short' });

      const completedCount = tasks.filter((t) => {
        if (!t.completed) return false;
        const refDate = t.completedAt ? new Date(t.completedAt) : new Date(t.updatedAt);
        return toDayKey(refDate) === dayKey;
      }).length;

      const pendingCount = tasks.filter((t) => {
        if (t.completed) return false;
        const refDate = t.dueDate ? new Date(t.dueDate) : new Date(t.createdAt);
        return toDayKey(refDate) === dayKey;
      }).length;

      weeklyStats.push({
        date: dayKey,
        day: label,
        completed: completedCount,
        pending: pendingCount,
      });
    }

    const overdueTasks = tasks.filter(
      (t) =>
        !t.completed &&
        t.dueDate &&
        new Date(t.dueDate) < new Date(now.getFullYear(), now.getMonth(), now.getDate())
    ).length;

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      todayTasks,
      overdueTasks,
      completionRate,
      priorityBreakdown,
      weeklyStats,
      todayTaskList: todayTasksList,
    });
  } catch (err) {
    next(err);
  }
};

exports.seedDemoTasks = async (req, res, next) => {
  try {
    const created = await seedSampleTasksForUser(req.user._id);
    res.status(201).json({
      message: `Added ${created.length} sample tasks for demonstration.`,
      tasks: created,
    });
  } catch (err) {
    next(err);
  }
};
