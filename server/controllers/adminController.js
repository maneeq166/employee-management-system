const Attendance = require('../models/Attendance');
const EmployeeProfile = require('../models/EmployeeProfile');
const Leave = require('../models/Leave');
const Timesheet = require('../models/Timesheet');

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

exports.getAdminStats = async (_req, res) => {
  try {
    const { start, end } = getTodayRange();
    const today = new Date();
    const month = today.getMonth();
    const date = today.getDate();

    const [totalEmployees, presentToday, pendingLeaves, pendingTimesheets, employees] = await Promise.all([
      EmployeeProfile.countDocuments({ role: 'employee' }),
      Attendance.countDocuments({ date: { $gte: start, $lte: end }, checkIn: { $ne: null } }),
      Leave.countDocuments({ status: 'pending' }),
      Timesheet.countDocuments({ status: 'pending' }),
      EmployeeProfile.find({ role: 'employee' })
    ]);

    const birthdaysToday = employees.filter((emp) => {
      if (!emp.dateOfBirth) return false;
      const dob = new Date(emp.dateOfBirth);
      return dob.getMonth() === month && dob.getDate() === date;
    }).map((emp) => ({ name: emp.name, dateOfBirth: emp.dateOfBirth }));

    const anniversariesToday = employees.filter((emp) => {
      if (!emp.dateOfJoining) return false;
      const doj = new Date(emp.dateOfJoining);
      return doj.getMonth() === month && doj.getDate() === date;
    }).map((emp) => ({ name: emp.name, dateOfJoining: emp.dateOfJoining }));

    return res.json({
      totalEmployees,
      presentToday,
      pendingLeaves,
      pendingTimesheets,
      birthdaysToday,
      anniversariesToday
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch admin stats', error: error.message });
  }
};
