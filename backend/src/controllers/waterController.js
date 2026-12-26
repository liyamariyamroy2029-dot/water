const { WaterLog } = require('../models/WaterLog');
const { getOrCreateGoalSetting } = require('./goalController');
const { buildDateWindow, formatDateKey, isValidDateKey } = require('../utils/dateUtils');

function resolveDateKey(input) {
  if (!input) {
    return formatDateKey(new Date());
  }
  if (!isValidDateKey(input)) {
    const err = new Error('Invalid date format. Expected YYYY-MM-DD.');
    err.statusCode = 400;
    throw err;
  }
  return input;
}

function calculateStreak(historyDesc, dailyGoalMl) {
  // historyDesc is ordered from newest date to oldest date
  let streak = 0;
  for (let i = 0; i < historyDesc.length; i += 1) {
    const entry = historyDesc[i];
    if (entry.totalMl >= dailyGoalMl) {
      streak += 1;
    } else if (i === 0) {
      // Allow today to still be in progress without breaking yesterday's streak
      continue;
    } else {
      break;
    }
  }
  return streak;
}

async function getSummary(req, res, next) {
  try {
    const dateKey = resolveDateKey(req.query.date);
    const requestedDays = Number(req.query.days) || 7;
    const days = Math.min(Math.max(requestedDays, 1), 30);

    const [goal, logs, windowAgg] = await Promise.all([
      getOrCreateGoalSetting(),
      WaterLog.find({ dateKey }).sort({ loggedAt: -1 }),
      WaterLog.aggregate([
        { $match: { dateKey: { $in: buildDateWindow(dateKey, days) } } },
        {
          $group: {
            _id: '$dateKey',
            totalMl: { $sum: '$amountMl' },
            entries: { $sum: 1 },
          },
        },
      ]),
    ]);

    const totalsMap = new Map(windowAgg.map((item) => [item._id, item]));
    const dateKeys = buildDateWindow(dateKey, days);
    const history = dateKeys.map((key) => {
      const record = totalsMap.get(key);
      const totalMl = record ? record.totalMl : 0;
      const entries = record ? record.entries : 0;
      return {
        dateKey: key,
        totalMl,
        entries,
        goalMl: goal.dailyGoalMl,
        percentage: Math.min(Math.round((totalMl / goal.dailyGoalMl) * 100), 100),
      };
    });

    const totalMl = logs.reduce((sum, item) => sum + item.amountMl, 0);
    const remainingMl = Math.max(goal.dailyGoalMl - totalMl, 0);
    const percentage = Math.min(Math.round((totalMl / goal.dailyGoalMl) * 100), 100);

    // Compute streak using up to 30 recent days
    const streakKeys = buildDateWindow(dateKey, 30);
    const streakAgg = await WaterLog.aggregate([
      { $match: { dateKey: { $in: streakKeys } } },
      { $group: { _id: '$dateKey', totalMl: { $sum: '$amountMl' } } },
    ]);
    const streakMap = new Map(streakAgg.map((item) => [item._id, item.totalMl]));
    const streakSeriesDesc = [...streakKeys]
      .reverse()
      .map((key) => ({ dateKey: key, totalMl: streakMap.get(key) || 0 }));

    res.json({
      dateKey,
      totalMl,
      dailyGoalMl: goal.dailyGoalMl,
      remainingMl,
      percentage,
      goalMet: totalMl >= goal.dailyGoalMl,
      streakDays: calculateStreak(streakSeriesDesc, goal.dailyGoalMl),
      goal,
      logs,
      history,
    });
  } catch (err) {
    next(err);
  }
}

async function listLogs(req, res, next) {
  try {
    const filter = {};
    if (req.query.date) {
      filter.dateKey = resolveDateKey(req.query.date);
    }
    const logs = await WaterLog.find(filter).sort({ loggedAt: -1 }).limit(100);
    res.json(logs);
  } catch (err) {
    next(err);
  }
}

async function createLog(req, res, next) {
  try {
    const { amountMl, drinkType, note, dateKey, loggedAt } = req.body;
    const resolvedDate = resolveDateKey(dateKey);

    const log = await WaterLog.create({
      amountMl: Number(amountMl),
      drinkType: drinkType || 'water',
      note: note || '',
      dateKey: resolvedDate,
      loggedAt: loggedAt ? new Date(loggedAt) : new Date(),
    });

    res.status(201).json(log);
  } catch (err) {
    next(err);
  }
}

async function updateLog(req, res, next) {
  try {
    const { id } = req.params;
    const { amountMl, drinkType, note } = req.body;

    const log = await WaterLog.findById(id);
    if (!log) {
      return res.status(404).json({ message: 'Water intake log not found.' });
    }

    if (amountMl !== undefined) log.amountMl = Number(amountMl);
    if (drinkType !== undefined) log.drinkType = drinkType;
    if (note !== undefined) log.note = note;

    await log.save();
    return res.json(log);
  } catch (err) {
    return next(err);
  }
}

async function deleteLog(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await WaterLog.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Water intake log not found.' });
    }
    return res.json({ message: 'Log deleted.', id: deleted._id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getSummary,
  listLogs,
  createLog,
  updateLog,
  deleteLog,
};
