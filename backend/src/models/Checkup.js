const mongoose = require('mongoose');

const checkupSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Checkup title is required'],
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      enum: ['Annual Physical', 'Blood Panel', 'Dental', 'Vision', 'Cardiology', 'Imaging', 'Other'],
      default: 'Annual Physical',
    },
    provider: {
      type: String,
      trim: true,
      default: 'Primary Care Clinic',
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Scheduled date is required'],
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Completed', 'Overdue'],
      default: 'Upcoming',
    },
    resultSummary: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Checkup', checkupSchema);
