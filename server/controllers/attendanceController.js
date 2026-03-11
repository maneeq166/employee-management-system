const Attendance = require('../models/Attendance');
const Holiday = require('../models/Holiday');
const { getAttendanceSummary } = require('../utils/attendanceSummary');

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfDay = (date) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const computeHours = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return null;
  const diffMs = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  const hours = Math.max(0, diffMs / (1000 * 60 * 60));
  return Number(hours.toFixed(2));
};

const computeStatusFromHours = (hours) => {
  if (hours >= 8) return 'present';
  if (hours >= 4) return 'halfDay';
  return 'absent';
};

const resolveStatus = (item, hoursOverride = null) => {
  if (item.status) return item.status;
  if (!item.checkIn) return 'absent';
  const hours = hoursOverride ?? item.totalHours ?? computeHours(item.checkIn, item.checkOut) ?? 0;
  return computeStatusFromHours(hours);
};

exports.checkIn = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const today = startOfDay(new Date());

    let attendance = await Attendance.findOne({ employeeId, date: today });

    if (attendance && attendance.checkIn) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    if (!attendance) {
      attendance = await Attendance.create({ employeeId, date: today, checkIn: new Date(), status: 'present' });
    } else {
      attendance.checkIn = new Date();
      attendance.status = 'present';
      await attendance.save();
    }

    return res.json(attendance);
  } catch (error) {
    return res.status(500).json({ message: 'Check-in failed', error: error.message });
  }
};

exports.checkOut = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const today = startOfDay(new Date());

    const attendance = await Attendance.findOne({ employeeId, date: today });
    if (!attendance || !attendance.checkIn) {
      return res.status(400).json({ message: 'Check-in required before check-out' });
    }

    if (attendance.checkOut) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    attendance.checkOut = new Date();
    const hours = computeHours(attendance.checkIn, attendance.checkOut) || 0;
    attendance.totalHours = hours;
    attendance.status = computeStatusFromHours(hours);
    await attendance.save();

    return res.json(attendance);
  } catch (error) {
    return res.status(500).json({ message: 'Check-out failed', error: error.message });
  }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const attendance = await Attendance.find({ employeeId }).sort({ date: -1 });
    const withHours = attendance.map((item) => {
      const totalHours = item.checkOut ? computeHours(item.checkIn, item.checkOut) : null;
      return {
        ...item.toObject(),
        totalHours,
        status: resolveStatus(item, totalHours ?? 0)
      };
    });
    return res.json(withHours);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch attendance', error: error.message });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);
    const { employeeId, from, to } = req.query;

    const filter = {};
    if (employeeId) {
      filter.employeeId = employeeId;
    }

    if (from || to) {
      const start = from ? startOfDay(new Date(from)) : startOfDay(new Date('1970-01-01'));
      const end = to ? endOfDay(new Date(to)) : endOfDay(new Date());
      filter.date = { $gte: start, $lte: end };
    }

    const [total, items] = await Promise.all([
      Attendance.countDocuments(filter),
      Attendance.find(filter)
        .populate('employeeId', 'name email')
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
    ]);

    const data = items.map((item) => {
      const totalHours = item.checkOut ? computeHours(item.checkIn, item.checkOut) : null;
      return {
        ...item.toObject(),
        totalHours,
        status: resolveStatus(item, totalHours ?? 0)
      };
    });

    return res.json({ data, total, page, limit });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch attendance', error: error.message });
  }
};

exports.getAllAttendance = async (_req, res) => {
  try {
    const attendance = await Attendance.find().sort({ date: -1 });
    const withHours = attendance.map((item) => {
      const totalHours = item.checkOut ? computeHours(item.checkIn, item.checkOut) : null;
      return {
        ...item.toObject(),
        totalHours,
        status: resolveStatus(item, totalHours ?? 0)
      };
    });
    return res.json(withHours);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch attendance', error: error.message });
  }
};

exports.getAttendanceSummary = async (req, res) => {
  try {
    const summary = await getAttendanceSummary(req.user.id);
    return res.json(summary);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch attendance summary', error: error.message });
  }
};

exports.getWeeklyHours = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const now = new Date();
    // Previous 7 calendar days window (including today)
    const startOfRange = new Date(now);
    startOfRange.setDate(now.getDate() - 6);
    startOfRange.setHours(0, 0, 0, 0);
    const endOfRange = new Date(now);
    endOfRange.setHours(23, 59, 59, 999);

    const attendance = await Attendance.find({
      employeeId,
      date: { $gte: startOfRange, $lte: endOfRange }
    });

    const dailyHours = Array.from({ length: 7 }).map((_, index) => {
      const dayDate = new Date(startOfRange);
      dayDate.setDate(startOfRange.getDate() + index);
      const record = attendance.find(
        (a) => new Date(a.date).toDateString() === dayDate.toDateString()
      );
      const hours = record && record.checkOut ? computeHours(record.checkIn, record.checkOut) : 0;
      const dayName = dayDate.toLocaleDateString('en-US', { weekday: 'short' });
      return { day: dayName, date: dayDate.toISOString().split('T')[0], hours: hours || 0 };
    });

    const totalHours = dailyHours.reduce((sum, day) => sum + day.hours, 0);

    return res.json({ dailyHours, totalHours: Number(totalHours.toFixed(2)) });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch weekly hours', error: error.message });
  }
};

exports.getUtilization = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const holidays = await Holiday.find({
      date: { $gte: startOfMonth, $lte: endOfMonth }
    });

    const holidayKeys = new Set(
      holidays.map((h) => {
        const d = new Date(h.date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      })
    );

    let workingDays = 0;
    const cursor = new Date(startOfMonth);
    while (cursor <= endOfMonth) {
      const day = cursor.getDay();
      const dateKey = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
      if (day !== 0 && day !== 6 && !holidayKeys.has(dateKey)) {
        workingDays += 1;
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    const expectedHours = workingDays * 8;

    const attendance = await Attendance.find({
      employeeId,
      date: { $gte: startOfMonth, $lte: endOfMonth },
      checkOut: { $ne: null }
    });

    const actualHours = attendance.reduce((sum, record) => {
      return sum + (record.totalHours || 0);
    }, 0);

    const utilization = expectedHours > 0 ? Math.round((actualHours / expectedHours) * 100) : 0;

    return res.json({
      expectedHours,
      actualHours: Number(actualHours.toFixed(2)),
      utilization
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch utilization', error: error.message });
  }
};
