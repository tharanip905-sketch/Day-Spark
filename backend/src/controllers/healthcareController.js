const Medication = require('../models/Medication');
const Appointment = require('../models/Appointment');
const Checkup = require('../models/Checkup');
const WellnessLog = require('../models/WellnessLog');

// --- Medications ---
exports.getMedications = async (req, res, next) => {
  try {
    const medications = await Medication.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ medications });
  } catch (err) {
    next(err);
  }
};

exports.createMedication = async (req, res, next) => {
  try {
    const { name, dosage, frequency, scheduleTime, prescribedBy, notes } = req.body;
    if (!name?.trim() || !dosage?.trim()) {
      return res.status(400).json({ message: 'Medication name and dosage are required.' });
    }
    const medication = await Medication.create({
      user: req.user._id,
      name: name.trim(),
      dosage: dosage.trim(),
      frequency: frequency || 'Once Daily',
      scheduleTime: scheduleTime?.trim() || '08:00 AM',
      prescribedBy: prescribedBy?.trim() || '',
      notes: notes?.trim() || '',
    });
    res.status(201).json({ message: 'Medication added.', medication });
  } catch (err) {
    next(err);
  }
};

exports.updateMedication = async (req, res, next) => {
  try {
    const medication = await Medication.findOne({ _id: req.params.id, user: req.user._id });
    if (!medication) return res.status(404).json({ message: 'Medication not found.' });

    const { name, dosage, frequency, scheduleTime, prescribedBy, notes, active } = req.body;
    if (name !== undefined) medication.name = name.trim();
    if (dosage !== undefined) medication.dosage = dosage.trim();
    if (frequency !== undefined) medication.frequency = frequency;
    if (scheduleTime !== undefined) medication.scheduleTime = scheduleTime.trim();
    if (prescribedBy !== undefined) medication.prescribedBy = prescribedBy.trim();
    if (notes !== undefined) medication.notes = notes.trim();
    if (active !== undefined) medication.active = Boolean(active);

    await medication.save();
    res.json({ message: 'Medication updated.', medication });
  } catch (err) {
    next(err);
  }
};

exports.toggleMedicationTaken = async (req, res, next) => {
  try {
    const medication = await Medication.findOne({ _id: req.params.id, user: req.user._id });
    if (!medication) return res.status(404).json({ message: 'Medication not found.' });

    medication.takenToday = !medication.takenToday;
    medication.lastTakenAt = medication.takenToday ? new Date() : null;
    await medication.save();
    res.json({ message: 'Dose status updated.', medication });
  } catch (err) {
    next(err);
  }
};

exports.deleteMedication = async (req, res, next) => {
  try {
    const deleted = await Medication.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Medication not found.' });
    res.json({ message: 'Medication removed.', id: req.params.id });
  } catch (err) {
    next(err);
  }
};

// --- Doctor Appointments ---
exports.getAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ user: req.user._id })
      .sort({ appointmentDate: 1 })
      .lean();
    res.json({ appointments });
  } catch (err) {
    next(err);
  }
};

exports.createAppointment = async (req, res, next) => {
  try {
    const { doctorName, specialty, location, appointmentDate, timeSlot, status, notes } = req.body;
    if (!doctorName?.trim() || !specialty?.trim() || !appointmentDate) {
      return res
        .status(400)
        .json({ message: 'Doctor name, specialty, and appointment date are required.' });
    }
    const appointment = await Appointment.create({
      user: req.user._id,
      doctorName: doctorName.trim(),
      specialty: specialty.trim(),
      location: location?.trim() || 'MediTask Medical Center',
      appointmentDate: new Date(appointmentDate),
      timeSlot: timeSlot?.trim() || '10:30 AM',
      status: status || 'Scheduled',
      notes: notes?.trim() || '',
    });
    res.status(201).json({ message: 'Appointment scheduled.', appointment });
  } catch (err) {
    next(err);
  }
};

exports.updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOne({ _id: req.params.id, user: req.user._id });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found.' });

    const { doctorName, specialty, location, appointmentDate, timeSlot, status, notes } = req.body;
    if (doctorName !== undefined) appointment.doctorName = doctorName.trim();
    if (specialty !== undefined) appointment.specialty = specialty.trim();
    if (location !== undefined) appointment.location = location.trim();
    if (appointmentDate !== undefined) appointment.appointmentDate = new Date(appointmentDate);
    if (timeSlot !== undefined) appointment.timeSlot = timeSlot.trim();
    if (status !== undefined) appointment.status = status;
    if (notes !== undefined) appointment.notes = notes.trim();

    await appointment.save();
    res.json({ message: 'Appointment updated.', appointment });
  } catch (err) {
    next(err);
  }
};

exports.deleteAppointment = async (req, res, next) => {
  try {
    const deleted = await Appointment.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Appointment not found.' });
    res.json({ message: 'Appointment removed.', id: req.params.id });
  } catch (err) {
    next(err);
  }
};

// --- Health Checkups ---
exports.getCheckups = async (req, res, next) => {
  try {
    const checkups = await Checkup.find({ user: req.user._id })
      .sort({ scheduledDate: 1 })
      .lean();
    res.json({ checkups });
  } catch (err) {
    next(err);
  }
};

exports.createCheckup = async (req, res, next) => {
  try {
    const { title, category, provider, scheduledDate, status, resultSummary } = req.body;
    if (!title?.trim() || !scheduledDate) {
      return res.status(400).json({ message: 'Checkup title and scheduled date are required.' });
    }
    const checkup = await Checkup.create({
      user: req.user._id,
      title: title.trim(),
      category: category || 'Annual Physical',
      provider: provider?.trim() || 'Primary Care Clinic',
      scheduledDate: new Date(scheduledDate),
      status: status || 'Upcoming',
      resultSummary: resultSummary?.trim() || '',
    });
    res.status(201).json({ message: 'Health checkup added.', checkup });
  } catch (err) {
    next(err);
  }
};

exports.updateCheckup = async (req, res, next) => {
  try {
    const checkup = await Checkup.findOne({ _id: req.params.id, user: req.user._id });
    if (!checkup) return res.status(404).json({ message: 'Health checkup not found.' });

    const { title, category, provider, scheduledDate, status, resultSummary } = req.body;
    if (title !== undefined) checkup.title = title.trim();
    if (category !== undefined) checkup.category = category;
    if (provider !== undefined) checkup.provider = provider.trim();
    if (scheduledDate !== undefined) checkup.scheduledDate = new Date(scheduledDate);
    if (status !== undefined) checkup.status = status;
    if (resultSummary !== undefined) checkup.resultSummary = resultSummary.trim();

    await checkup.save();
    res.json({ message: 'Health checkup updated.', checkup });
  } catch (err) {
    next(err);
  }
};

exports.deleteCheckup = async (req, res, next) => {
  try {
    const deleted = await Checkup.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Health checkup not found.' });
    res.json({ message: 'Health checkup deleted.', id: req.params.id });
  } catch (err) {
    next(err);
  }
};

// --- Wellness Tracker ---
exports.getWellnessLogs = async (req, res, next) => {
  try {
    const logs = await WellnessLog.find({ user: req.user._id }).sort({ date: -1 }).limit(14).lean();
    res.json({ logs });
  } catch (err) {
    next(err);
  }
};

exports.createWellnessLog = async (req, res, next) => {
  try {
    const { date, waterGlasses, sleepHours, activeMinutes, steps, mood, heartRateBpm, notes } =
      req.body;
    const log = await WellnessLog.create({
      user: req.user._id,
      date: date ? new Date(date) : new Date(),
      waterGlasses: Number(waterGlasses ?? 6),
      sleepHours: Number(sleepHours ?? 7.5),
      activeMinutes: Number(activeMinutes ?? 30),
      steps: Number(steps ?? 7000),
      mood: mood || 'Balanced',
      heartRateBpm: Number(heartRateBpm ?? 72),
      notes: notes?.trim() || '',
    });
    res.status(201).json({ message: 'Wellness log recorded.', log });
  } catch (err) {
    next(err);
  }
};

exports.deleteWellnessLog = async (req, res, next) => {
  try {
    const deleted = await WellnessLog.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Wellness log not found.' });
    res.json({ message: 'Wellness log removed.', id: req.params.id });
  } catch (err) {
    next(err);
  }
};
