const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect, authorize } = require('../middlewares/auth');
const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  getAppointmentDetails
} = require('../controllers/appointmentController');

router.post('/', protect, authorize('student'), [
  body('availabilityId').isMongoId()
], bookAppointment);

router.get('/my', protect, getMyAppointments);
router.get('/:id', protect, getAppointmentDetails);
router.put('/:id/cancel', protect, cancelAppointment);

module.exports = router;
