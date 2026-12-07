const Task = require('../models/Task');
const User = require('../models/User');
const Medication = require('../models/Medication');
const Appointment = require('../models/Appointment');
const Checkup = require('../models/Checkup');
const WellnessLog = require('../models/WellnessLog');

function daysFromToday(offsetDays, hour = 14) {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return date;
}

function buildSampleTasks(userId) {
  return [
    {
      user: userId,
      title: 'Take Morning Lisinopril & Vitamin D3 Dose',
      description: 'Take with a full glass of water after breakfast and log blood pressure.',
      priority: 'High',
      category: 'Medication',
      dueDate: daysFromToday(0, 9),
      completed: true,
      completedAt: daysFromToday(0, 9),
    },
    {
      user: userId,
      title: 'Fasting Lipid Panel & HbA1c Lab Work',
      description: 'Arrive 15 minutes early at MediTask Diagnostics Wing B; water only before blood draw.',
      priority: 'High',
      category: 'Lab Work',
      dueDate: daysFromToday(0, 16),
      completed: false,
    },
    {
      user: userId,
      title: 'Cardiology Follow-Up Preparation',
      description: 'Export 7-day resting heart rate & blood pressure summary for Dr. Elena Carter.',
      priority: 'High',
      category: 'Appointment',
      dueDate: daysFromToday(2, 11),
      completed: false,
    },
    {
      user: userId,
      title: 'Evening Physical Therapy Mobility Routine',
      description: '25-minute guided lumbar & shoulder mobility session.',
      priority: 'Medium',
      category: 'Therapy',
      dueDate: daysFromToday(1, 18),
      completed: false,
    },
    {
      user: userId,
      title: 'Refill Metformin 500mg Prescription',
      description: 'Confirm 90-day mail-order pharmacy delivery status.',
      priority: 'Medium',
      category: 'Medication',
      dueDate: daysFromToday(-1, 15),
      completed: true,
      completedAt: daysFromToday(-1, 14),
    },
    {
      user: userId,
      title: 'Schedule Annual Dental Cleaning',
      description: 'Book morning slot with Dr. Hannah Brooks for 6-month cleaning.',
      priority: 'Low',
      category: 'Checkup',
      dueDate: daysFromToday(4, 10),
      completed: false,
    },
    {
      user: userId,
      title: 'Hydration & 8,000 Steps Wellness Goal',
      description: 'Drink 8 glasses of water and complete afternoon brisk walk.',
      priority: 'Medium',
      category: 'Wellness',
      dueDate: daysFromToday(-2, 19),
      completed: true,
      completedAt: daysFromToday(-2, 19),
    },
    {
      user: userId,
      title: 'Update Emergency Contact & Allergy Card',
      description: 'Verify primary care contact details in MediTask profile.',
      priority: 'Low',
      category: 'Checkup',
      dueDate: daysFromToday(-3, 12),
      completed: true,
      completedAt: daysFromToday(-3, 12),
    },
    {
      user: userId,
      title: 'Comprehensive Vision Screening',
      description: 'Annual retinal scan and prescription check at Horizon Eye Care.',
      priority: 'High',
      category: 'Checkup',
      dueDate: daysFromToday(6, 13),
      completed: false,
    },
  ];
}

async function seedSampleTasksForUser(userId) {
  const tasks = buildSampleTasks(userId);
  const createdTasks = await Task.insertMany(tasks);

  const medCount = await Medication.countDocuments({ user: userId });
  if (medCount === 0) {
    await Medication.insertMany([
      {
        user: userId,
        name: 'Lisinopril',
        dosage: '10 mg',
        frequency: 'Once Daily',
        scheduleTime: '08:00 AM',
        prescribedBy: 'Dr. Elena Carter',
        notes: 'Monitor morning blood pressure reading.',
        takenToday: true,
        lastTakenAt: daysFromToday(0, 8),
      },
      {
        user: userId,
        name: 'Vitamin D3',
        dosage: '2000 IU',
        frequency: 'Once Daily',
        scheduleTime: '08:30 AM',
        prescribedBy: 'Dr. Marcus Lin',
        notes: 'Take with breakfast for optimal absorption.',
        takenToday: true,
        lastTakenAt: daysFromToday(0, 9),
      },
      {
        user: userId,
        name: 'Magnesium Glycinate',
        dosage: '200 mg',
        frequency: 'Once Daily',
        scheduleTime: '09:30 PM',
        prescribedBy: 'Dr. Marcus Lin',
        notes: 'Supports evening muscle recovery and sleep quality.',
        takenToday: false,
      },
    ]);
  }

  const apptCount = await Appointment.countDocuments({ user: userId });
  if (apptCount === 0) {
    await Appointment.insertMany([
      {
        user: userId,
        doctorName: 'Dr. Elena Carter',
        specialty: 'Cardiology',
        location: 'Crimson Heart Pavilion, Suite 402',
        appointmentDate: daysFromToday(2, 10),
        timeSlot: '10:30 AM',
        status: 'Scheduled',
        notes: 'Bring 7-day BP log and recent lipid panel results.',
      },
      {
        user: userId,
        doctorName: 'Dr. Marcus Lin',
        specialty: 'Internal Medicine',
        location: 'MediTask Telehealth Portal',
        appointmentDate: daysFromToday(5, 14),
        timeSlot: '02:15 PM',
        status: 'Scheduled',
        notes: 'Quarterly wellness & lab review.',
      },
      {
        user: userId,
        doctorName: 'Dr. Priya Nair',
        specialty: 'Dermatology',
        location: 'Westside Clinical Plaza',
        appointmentDate: daysFromToday(-3, 11),
        timeSlot: '11:00 AM',
        status: 'Completed',
        notes: 'Annual skin screening cleared.',
      },
    ]);
  }

  const checkupCount = await Checkup.countDocuments({ user: userId });
  if (checkupCount === 0) {
    await Checkup.insertMany([
      {
        user: userId,
        title: 'Comprehensive Metabolic & Lipid Panel',
        category: 'Blood Panel',
        provider: 'MediTask Diagnostics Lab',
        scheduledDate: daysFromToday(0, 16),
        status: 'Upcoming',
        resultSummary: 'Pending sample collection today.',
      },
      {
        user: userId,
        title: 'Annual Physical Exam',
        category: 'Annual Physical',
        provider: 'Dr. Marcus Lin — Primary Care',
        scheduledDate: daysFromToday(-5, 9),
        status: 'Completed',
        resultSummary: 'BP 118/76 mmHg, resting HR 68 bpm — all vitals normal.',
      },
      {
        user: userId,
        title: 'Retinal & Vision Screening',
        category: 'Vision',
        provider: 'Horizon Eye Institute',
        scheduledDate: daysFromToday(6, 13),
        status: 'Upcoming',
        resultSummary: '',
      },
    ]);
  }

  const wellnessCount = await WellnessLog.countDocuments({ user: userId });
  if (wellnessCount === 0) {
    await WellnessLog.insertMany([
      {
        user: userId,
        date: daysFromToday(0, 10),
        waterGlasses: 7,
        sleepHours: 7.8,
        activeMinutes: 42,
        steps: 8640,
        mood: 'Energized',
        heartRateBpm: 68,
        notes: 'Morning walk and consistent hydration.',
      },
      {
        user: userId,
        date: daysFromToday(-1, 20),
        waterGlasses: 8,
        sleepHours: 7.2,
        activeMinutes: 35,
        steps: 7920,
        mood: 'Balanced',
        heartRateBpm: 70,
        notes: 'Evening mobility routine completed.',
      },
    ]);
  }

  return createdTasks;
}

async function ensureDemoAccount() {
  const demoEmail = 'alex@meditask.io';
  let demoUser = await User.findOne({ email: demoEmail });

  if (!demoUser) {
    const demoPassword = process.env.DEMO_ACCOUNT_PASSWORD;
    if (!demoPassword) {
      console.log('Demo account seeding skipped; set DEMO_ACCOUNT_PASSWORD in backend/.env to enable it.');
      return null;
    }

    demoUser = await User.create({
      fullName: 'Alex Mercer',
      email: demoEmail,
      password: demoPassword,
      roleTitle: 'Patient Care Coordinator',
      bio: 'Managing daily medications, preventive checkups, and cardiovascular wellness.',
      themeSettings: { mode: 'crimson', accentGlow: true, compactMode: false, animations: true },
    });
    await seedSampleTasksForUser(demoUser._id);
    console.log('Seeded optional demo account.');
  } else {
    const taskCount = await Task.countDocuments({ user: demoUser._id });
    if (taskCount === 0) {
      await seedSampleTasksForUser(demoUser._id);
    }
  }
  return demoUser;
}

if (require.main === module) {
  require('dotenv').config();
  const { connectDB, disconnectDB } = require('../config/db');
  connectDB()
    .then(async () => {
      await ensureDemoAccount();
      await disconnectDB();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = {
  buildSampleTasks,
  seedSampleTasksForUser,
  ensureDemoAccount,
};
