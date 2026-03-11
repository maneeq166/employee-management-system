const express = require('express');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/role');
const {
  getHolidays,
  createHoliday,
  deleteHoliday
} = require('../controllers/holidayController');

const router = express.Router();

router.get('/', auth, getHolidays);
router.post('/', auth, adminOnly, createHoliday);
router.delete('/:id', auth, adminOnly, deleteHoliday);

module.exports = router;
