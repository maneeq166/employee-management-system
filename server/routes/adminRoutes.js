const express = require('express');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/role');
const { getAdminStats } = require('../controllers/adminController');

const router = express.Router();

router.get('/stats', auth, adminOnly, getAdminStats);

module.exports = router;
