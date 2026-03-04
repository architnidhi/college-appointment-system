const Appointment = require('../models/Appointment');
const Availability = require('../models/Availability');
const { validationResult } = require('express-validator');

const bookAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { availabilityId } = req.body;
    const availability = await Availability.findById(availabilityId).populate('professor');
    if (!availability) return res.status(404).json({ success: false, message: 'Slot not found' });
    if (availability.isBooked) return res.status(400).json({ success: false, message: 'Slot already booked' });

    const existing = await Appointment.findOne({
      student: req.user._id,
      date: availability.date,
      startTime: availability.startTime,
      status: { $ne: 'cancelled' }
    });
    if (existing) return res.status(400).json({ success: false, message: 'You already have an appointment at this time' });

    const appointment = await Appointment.create({
      student: req.user._id,
      professor: availability.professor._id,
      availability: availability._id,
      date: availability.date,
      startTime: availability.startTime,
      endTime: availability.endTime
    });

    availability.isBooked = true;
    await availability.save();

    await appointment.populate('student', 'name email');
    await appointment.populate('professor', 'name email');

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Duplicate appointment' });
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMyAppointments = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') query.student = req.user._id;
    else if (req.user.role === 'professor') query.professor = req.user._id;

    const appointments = await Appointment.find(query)
      .populate('student', 'name email')
      .populate('professor', 'name email')
      .sort({ date: -1, startTime: -1 });

    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const isStudent = appointment.student.toString() === req.user._id.toString();
    const isProfessor = appointment.professor.toString() === req.user._id.toString();
    if (!isStudent && !isProfessor) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Already cancelled' });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = req.body.reason || 'No reason provided';
    await appointment.save();

    await Availability.findByIdAndUpdate(appointment.availability, { isBooked: false });

    res.json({ success: true, message: 'Cancelled successfully', data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getAppointmentDetails = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('student', 'name email')
      .populate('professor', 'name email');

    if (!appointment) return res.status(404).json({ success: false, message: 'Not found' });

    const isStudent = appointment.student._id.toString() === req.user._id.toString();
    const isProfessor = appointment.professor._id.toString() === req.user._id.toString();
    if (!isStudent && !isProfessor) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { bookAppointment, getMyAppointments, cancelAppointment, getAppointmentDetails };
