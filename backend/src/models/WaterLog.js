const mongoose = require('mongoose');

const DRINK_TYPES = ['water', 'sparkling', 'herbal_tea', 'electrolyte'];

const waterLogSchema = new mongoose.Schema(
  {
    amountMl: {
      type: Number,
      required: [true, 'Water amount in ml is required.'],
      min: [10, 'Minimum intake entry is 10 ml.'],
      max: [5000, 'Maximum single entry is 5000 ml.'],
    },
    drinkType: {
      type: String,
      enum: {
        values: DRINK_TYPES,
        message: 'Drink type must be water, sparkling, herbal_tea, or electrolyte.',
      },
      default: 'water',
    },
    note: {
      type: String,
      trim: true,
      maxlength: [200, 'Note must be 200 characters or fewer.'],
      default: '',
    },
    dateKey: {
      type: String,
      required: true,
      index: true,
    },
    loggedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

waterLogSchema.index({ dateKey: -1, loggedAt: -1 });

module.exports = {
  WaterLog: mongoose.model('WaterLog', waterLogSchema),
  DRINK_TYPES,
};
