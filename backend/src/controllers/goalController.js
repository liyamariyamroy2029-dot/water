const { GoalSetting, DEFAULT_GOAL_ML, DEFAULT_PRESETS_ML } = require('../models/GoalSetting');

async function getOrCreateGoalSetting() {
  let setting = await GoalSetting.findOne({ key: 'default' });
  if (!setting) {
    setting = await GoalSetting.create({
      key: 'default',
      dailyGoalMl: DEFAULT_GOAL_ML,
      cupPresetsMl: [...DEFAULT_PRESETS_ML],
      unit: 'ml',
    });
  }
  return setting;
}

async function getGoal(req, res, next) {
  try {
    const goal = await getOrCreateGoalSetting();
    res.json(goal);
  } catch (err) {
    next(err);
  }
}

async function updateGoal(req, res, next) {
  try {
    const { dailyGoalMl, cupPresetsMl, unit } = req.body;
    const goal = await getOrCreateGoalSetting();

    if (dailyGoalMl !== undefined) {
      goal.dailyGoalMl = Number(dailyGoalMl);
    }
    if (cupPresetsMl !== undefined) {
      goal.cupPresetsMl = cupPresetsMl.map(Number);
    }
    if (unit !== undefined) {
      goal.unit = unit;
    }

    await goal.save();
    res.json(goal);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getOrCreateGoalSetting,
  getGoal,
  updateGoal,
};
