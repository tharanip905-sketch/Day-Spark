const express = require('express');
const healthcareController = require('../controllers/healthcareController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// Medications
router.get('/medications', healthcareController.getMedications);
router.post('/medications', healthcareController.createMedication);
router.put('/medications/:id', healthcareController.updateMedication);
router.patch('/medications/:id/toggle', healthcareController.toggleMedicationTaken);
router.delete('/medications/:id', healthcareController.deleteMedication);

// Doctor Appointments
router.get('/appointments', healthcareController.getAppointments);
router.post('/appointments', healthcareController.createAppointment);
router.put('/appointments/:id', healthcareController.updateAppointment);
router.delete('/appointments/:id', healthcareController.deleteAppointment);

// Health Checkups
router.get('/checkups', healthcareController.getCheckups);
router.post('/checkups', healthcareController.createCheckup);
router.put('/checkups/:id', healthcareController.updateCheckup);
router.delete('/checkups/:id', healthcareController.deleteCheckup);

// Wellness Tracker
router.get('/wellness', healthcareController.getWellnessLogs);
router.post('/wellness', healthcareController.createWellnessLog);
router.delete('/wellness/:id', healthcareController.deleteWellnessLog);

module.exports = router;
