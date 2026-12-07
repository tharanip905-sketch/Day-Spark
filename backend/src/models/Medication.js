const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Medication name is required'],
      trim: true,
      maxlength: 100,
    },
    dosage: {
      type: String,
      required: [true, 'Dosage is required'],
      trim: true,
      maxlength: 60,
    },
    frequency: {
      type: String,
      enum: ['Once Daily', 'Twice Daily', 'Three Times Daily', 'Weekly', 'As Needed'],
      default: 'Once Daily',
    },
    scheduleTime: {
      type: String,
      trim: true,
      default: '08:00 AM',
    },
    prescribedBy: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    takenToday: {
      type: Boolean,
      default: false,
    },
    lastTakenAt: {
      type: Date,
      default: null,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Medication', medicationSchema);
