const express = require('express');
const auth = require('../middleware/auth');
const { allowRoles, adminOnly } = require('../middleware/role');
const {
  createLeave,
  getMyLeaves,
  getAllLeaves,
  approveLeave,
  rejectLeave
} = require('../controllers/leaveController');

const router = express.Router();

router.use(auth);
router.post('/', allowRoles('employee', 'admin'), createLeave);
router.get('/me', allowRoles('employee', 'admin'), getMyLeaves);
router.get('/all', adminOnly, getAllLeaves);
router.put('/:id/approve', adminOnly, approveLeave);
router.put('/:id/reject', adminOnly, rejectLeave);

module.exports = router;
