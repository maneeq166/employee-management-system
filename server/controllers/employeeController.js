const bcrypt = require('bcryptjs');
const User = require('../models/User');
const EmployeeProfile = require('../models/EmployeeProfile');
const Attendance = require('../models/Attendance');
const Timesheet = require('../models/Timesheet');
const Leave = require('../models/Leave');
const Payroll = require('../models/Payroll');
const AuditLog = require('../models/AuditLog');
const { getAttendanceSummary } = require('../utils/attendanceSummary');

const computeHours = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return null;
  const diffMs = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  const hours = Math.max(0, diffMs / (1000 * 60 * 60));
  return Math.round(hours * 100) / 100;
};

exports.getEmployees = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);
    const q = (req.query.q || '').trim();

    const filter = q
      ? {
          $or: [
            { name: new RegExp(q, 'i') },
            { email: new RegExp(q, 'i') },
            { department: new RegExp(q, 'i') },
            { role: new RegExp(q, 'i') }
          ]
        }
      : {};

    const [total, employees] = await Promise.all([
      EmployeeProfile.countDocuments(filter),
      EmployeeProfile.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
    ]);

    return res.json({ data: employees, total, page, limit });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch employees', error: error.message });
  }
};

exports.createEmployee = async (req, res) => {
  try {
    const { name, email, password, role = 'employee', department, dateOfBirth, dateOfJoining } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role });

    const profile = await EmployeeProfile.create({
      userId: user._id,
      name,
      email,
      role,
      department: department || '',
      dateOfBirth: dateOfBirth || null,
      dateOfJoining: dateOfJoining || null
    });

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'employee.create',
      targetType: 'EmployeeProfile',
      targetId: profile._id,
      meta: { email: profile.email }
    });

    return res.status(201).json(profile);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create employee', error: error.message });
  }
};

exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, department, dateOfBirth, dateOfJoining } = req.body;

    const profile = await EmployeeProfile.findById(id);
    if (!profile) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    profile.name = name ?? profile.name;
    profile.email = email ?? profile.email;
    profile.role = role ?? profile.role;
    profile.department = department ?? profile.department;
    profile.dateOfBirth = dateOfBirth ?? profile.dateOfBirth;
    profile.dateOfJoining = dateOfJoining ?? profile.dateOfJoining;

    await profile.save();

    if (email || name || role) {
      await User.findByIdAndUpdate(profile.userId, {
        ...(email ? { email } : {}),
        ...(name ? { name } : {}),
        ...(role ? { role } : {})
      });
    }

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'employee.update',
      targetType: 'EmployeeProfile',
      targetId: profile._id,
      meta: { email: profile.email }
    });

    return res.json(profile);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update employee', error: error.message });
  }
};

exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const profile = await EmployeeProfile.findById(id);
    if (!profile) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const employeeId = profile.userId;

    await Promise.all([
      EmployeeProfile.findByIdAndDelete(id),
      User.findByIdAndDelete(employeeId),
      Attendance.deleteMany({ employeeId }),
      Timesheet.deleteMany({ employeeId }),
      Leave.deleteMany({ employeeId }),
      Payroll.deleteMany({ employeeId })
    ]);

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'employee.delete',
      targetType: 'EmployeeProfile',
      targetId: profile._id,
      meta: { email: profile.email }
    });

    return res.json({ message: 'Employee and related records deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete employee', error: error.message });
  }
};

exports.getEmployeeProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const profile = await EmployeeProfile.findById(id);
    if (!profile) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const employeeId = profile.userId;
    const [attendance, timesheets, leaves, payroll, attendanceSummary] = await Promise.all([
      Attendance.find({ employeeId }).sort({ date: -1 }).limit(10),
      Timesheet.find({ employeeId }).sort({ date: -1 }).limit(10),
      Leave.find({ employeeId }).sort({ fromDate: -1 }).limit(10),
      Payroll.find({ employeeId }).sort({ createdAt: -1 }).limit(12),
      getAttendanceSummary(employeeId)
    ]);

    const attendanceWithHours = attendance.map((item) => ({
      ...item.toObject(),
      totalHours: item.checkOut ? computeHours(item.checkIn, item.checkOut) : null
    }));

    return res.json({
      employee: profile,
      attendance: attendanceWithHours,
      timesheets,
      leaves,
      payroll,
      attendanceSummary
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch employee profile', error: error.message });
  }
};
