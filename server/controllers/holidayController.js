const Holiday = require('../models/Holiday');

exports.getHolidays = async (_req, res) => {
  try {
    const items = await Holiday.find().sort({ date: 1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch holidays', error: error.message });
  }
};

exports.createHoliday = async (req, res) => {
  try {
    const { title, date } = req.body;
    if (!title || !date) {
      return res.status(400).json({ message: 'Title and date are required' });
    }

    const holiday = await Holiday.create({ title, date });
    return res.status(201).json(holiday);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create holiday', error: error.message });
  }
};

exports.deleteHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findByIdAndDelete(id);
    if (!holiday) {
      return res.status(404).json({ message: 'Holiday not found' });
    }
    return res.json({ message: 'Holiday deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete holiday', error: error.message });
  }
};
