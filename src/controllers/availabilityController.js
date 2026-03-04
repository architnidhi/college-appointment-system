const Availability = require('../models/Availability');
const { validationResult } = require('express-validator');

const createAvailability = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { slots } = req.body;
    const createdSlots = [];

    for (const slot of slots) {
      const availability = await Availability.create({
        professor: req.user._id,
        date: new Date(slot.date),
        startTime: slot.startTime,
        endTime: slot.endTime
      });
      createdSlots.push(availability);
    }

    res.status(201).json({ success: true, data: createdSlots });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Duplicate time slot' });
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getProfessorAvailability = async (req, res) => {
  try {
    const { professorId } = req.params;
    const { date } = req.query;

    let query = { professor: professorId, isBooked: false };
    if (date) {
      const startDate = new Date(date); startDate.setHours(0,0,0,0);
      const endDate = new Date(date); endDate.setHours(23,59,59,999);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const availability = await Availability.find(query).populate('professor', 'name email').sort({ date: 1, startTime: 1 });
    res.json({ success: true, data: availability });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMyAvailability = async (req, res) => {
  try {
    const availability = await Availability.find({ professor: req.user._id }).sort({ date: 1, startTime: 1 });
    res.json({ success: true, data: availability });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteAvailability = async (req, res) => {
  try {
    const availability = await Availability.findById(req.params.id);
    if (!availability) return res.status(404).json({ success: false, message: 'Not found' });
    if (availability.professor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (availability.isBooked) return res.status(400).json({ success: false, message: 'Cannot delete booked slot' });
    await availability.deleteOne();
    res.json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { createAvailability, getProfessorAvailability, getMyAvailability, deleteAvailability };
