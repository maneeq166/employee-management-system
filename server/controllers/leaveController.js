const Leave = require('../models/Leave');
const AuditLog = require('../models/AuditLog');

exports.createLeave = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { type, fromDate, toDate, reason } = req.body;

    if (!type || !fromDate || !toDate) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const leave = await Leave.create({
      employeeId,
      type,
      fromDate,
      toDate,
      reason: reason || ''
    });

    return res.status(201).json(leave);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create leave', error: error.message });
  }
};

exports.getMyLeaves = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const items = await Leave.find({ employeeId }).sort({ fromDate: -1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch leaves', error: error.message });
  }
};

exports.getAllLeaves = async (_req, res) => {
  try {
    const items = await Leave.find()
      .populate('employeeId', 'name email')
      .sort({ fromDate: -1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch leaves', error: error.message });
  }
};

exports.approveLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Leave.findByIdAndUpdate(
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
      return res.status(404).json({ message: 'Leave not found' });
    }

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'leave.approve',
      targetType: 'Leave',
      targetId: item._id,
      meta: { employeeId: item.employeeId }
    });

    return res.json({ success: true, leave: item });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to approve leave', error: error.message });
  }
};

exports.rejectLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};
    const item = await Leave.findByIdAndUpdate(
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
      return res.status(404).json({ message: 'Leave not found' });
    }

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'leave.reject',
      targetType: 'Leave',
      targetId: item._id,
      meta: { employeeId: item.employeeId, reason: reason || '' }
    });

    return res.json({ success: true, leave: item });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to reject leave', error: error.message });
  }
};
