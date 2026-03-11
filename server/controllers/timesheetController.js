const Timesheet = require('../models/Timesheet');
const AuditLog = require('../models/AuditLog');

exports.createTimesheet = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { project, module, phase, date, hours, comment } = req.body;

    if (!project || !module || !phase || !date || !hours) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const timesheet = await Timesheet.create({
      employeeId,
      project,
      module,
      phase,
      date,
      hours,
      comment: comment || ''
    });

    return res.status(201).json(timesheet);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create timesheet', error: error.message });
  }
};

exports.getMyTimesheets = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const items = await Timesheet.find({ employeeId }).sort({ date: -1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch timesheets', error: error.message });
  }
};

exports.getAllTimesheets = async (_req, res) => {
  try {
    const items = await Timesheet.find()
      .populate('employeeId', 'name email')
      .sort({ date: -1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch timesheets', error: error.message });
  }
};

exports.approveTimesheet = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Timesheet.findByIdAndUpdate(
      id,
      {
        status: 'approved',
        approvedBy: req.user.id,
        approvedAt: new Date(),
        rejectedBy: null,
        rejectedAt: null,
        rejectionReason: ''
      },
      { new: true }
    );
    if (!item) {
      return res.status(404).json({ message: 'Timesheet not found' });
    }

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'timesheet.approve',
      targetType: 'Timesheet',
      targetId: item._id,
      meta: { employeeId: item.employeeId }
    });

    return res.json({ success: true, timesheet: item });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to approve timesheet', error: error.message });
  }
};

exports.rejectTimesheet = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};
    const item = await Timesheet.findByIdAndUpdate(
      id,
      {
        status: 'rejected',
        rejectedBy: req.user.id,
        rejectedAt: new Date(),
        rejectionReason: reason || '',
        approvedBy: null,
        approvedAt: null
      },
      { new: true }
    );
    if (!item) {
      return res.status(404).json({ message: 'Timesheet not found' });
    }

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'timesheet.reject',
      targetType: 'Timesheet',
      targetId: item._id,
      meta: { employeeId: item.employeeId, reason: reason || '' }
    });

    return res.json({ success: true, timesheet: item });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to reject timesheet', error: error.message });
  }
};
