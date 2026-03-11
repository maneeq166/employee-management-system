const express = require('express');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/role');
const {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeProfile
} = require('../controllers/employeeController');

const router = express.Router();

router.use(auth, adminOnly);
router.get('/', getEmployees);
router.get('/:id/profile', getEmployeeProfile);
router.post('/', createEmployee);
router.put('/:id', updateEmployee);
router.delete('/:id', deleteEmployee);

module.exports = router;
