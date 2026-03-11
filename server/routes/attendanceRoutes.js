const express = require('express');
const auth = require('../middleware/auth');
const { allowRoles, adminOnly } = require('../middleware/role');
const {
  checkIn,
  checkOut,
  getMyAttendance,
  getAllAttendance,
  getAttendance,
  getAttendanceSummary,
  getWeeklyHours,
  getUtilization
} = require('../controllers/attendanceController');

const router = express.Router();

router.use(auth);
router.post('/checkin', allowRoles('employee', 'admin'), checkIn);
router.post('/checkout', allowRoles('employee', 'admin'), checkOut);
router.get('/me', allowRoles('employee', 'admin'), getMyAttendance);
router.get('/summary', allowRoles('employee', 'admin'), getAttendanceSummary);
router.get('/weekly-hours', allowRoles('employee', 'admin'), getWeeklyHours);
router.get('/utilization', allowRoles('employee', 'admin'), getUtilization);
router.get('/', adminOnly, getAttendance);
router.get('/all', adminOnly, getAllAttendance);

module.exports = router;
