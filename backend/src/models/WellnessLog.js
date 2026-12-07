const mongoose = require('mongoose');

const wellnessLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    waterGlasses: {
      type: Number,
      min: 0,
      max: 30,
      default: 6,
    },
    sleepHours: {
      type: Number,
      min: 0,
      max: 24,
      default: 7.5,
    },
    activeMinutes: {
      type: Number,
      min: 0,
      max: 600,
      default: 35,
    },
    steps: {
      type: Number,
      min: 0,
      max: 100000,
      default: 7500,
    },
    mood: {
      type: String,
      enum: ['Energized', 'Balanced', 'Tired', 'Stressed', 'Recovering'],
      default: 'Balanced',
    },
    heartRateBpm: {
      type: Number,
      min: 30,
      max: 220,
      default: 72,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WellnessLog', wellnessLogSchema);
