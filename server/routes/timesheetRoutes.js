const express = require('express');
const auth = require('../middleware/auth');
const { allowRoles, adminOnly } = require('../middleware/role');
const {
  createTimesheet,
  getMyTimesheets,
  getAllTimesheets,
  approveTimesheet,
  rejectTimesheet
} = require('../controllers/timesheetController');

const router = express.Router();

router.use(auth);
router.post('/', allowRoles('employee', 'admin'), createTimesheet);
router.get('/me', allowRoles('employee', 'admin'), getMyTimesheets);
router.get('/all', adminOnly, getAllTimesheets);
router.put('/:id/approve', adminOnly, approveTimesheet);
router.put('/:id/reject', adminOnly, rejectTimesheet);

module.exports = router;
