const express = require('express');
const auth = require('../middleware/auth');
const { allowRoles, adminOnly } = require('../middleware/role');
const {
  getMyPayroll,
  getAllPayroll,
  generatePayroll,
  getPayrollByEmployee
} = require('../controllers/payrollController');

const router = express.Router();

router.use(auth);
router.get('/me', allowRoles('employee', 'admin'), getMyPayroll);
router.get('/all', adminOnly, getAllPayroll);
router.get('/:employeeId', adminOnly, getPayrollByEmployee);
router.post('/generate', adminOnly, generatePayroll);

module.exports = router;
