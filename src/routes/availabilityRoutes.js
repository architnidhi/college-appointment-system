const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect, authorize } = require('../middlewares/auth');
const {
  createAvailability,
  getProfessorAvailability,
  getMyAvailability,
  deleteAvailability
} = require('../controllers/availabilityController');

router.post('/', protect, authorize('professor'), [
  body('slots').isArray(),
  body('slots.*.date').isISO8601(),
  body('slots.*.startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('slots.*.endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
], createAvailability);

router.get('/my', protect, authorize('professor'), getMyAvailability);
router.get('/:professorId', protect, getProfessorAvailability);
router.delete('/:id', protect, authorize('professor'), deleteAvailability);

module.exports = router;
