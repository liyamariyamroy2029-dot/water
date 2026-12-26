const mongoose = require('mongoose');

const DEFAULT_GOAL_ML = 2500;
const DEFAULT_PRESETS_ML = [200, 250, 350, 500];

const goalSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'default',
    },
    dailyGoalMl: {
      type: Number,
      required: true,
      min: [500, 'Daily goal must be at least 500 ml.'],
      max: [10000, 'Daily goal cannot exceed 10000 ml.'],
      default: DEFAULT_GOAL_ML,
    },
    cupPresetsMl: {
      type: [Number],
      default: () => [...DEFAULT_PRESETS_ML],
      validate: {
        validator(arr) {
          return (
            Array.isArray(arr) &&
            arr.length >= 1 &&
            arr.length <= 6 &&
            arr.every((n) => Number.isFinite(n) && n >= 25 && n <= 2500)
          );
        },
        message: 'Cup presets must contain 1 to 6 amounts between 25 ml and 2500 ml.',
      },
    },
    unit: {
      type: String,
      enum: ['ml', 'L'],
      default: 'ml',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = {
  GoalSetting: mongoose.model('GoalSetting', goalSettingSchema),
  DEFAULT_GOAL_ML,
  DEFAULT_PRESETS_ML,
};
