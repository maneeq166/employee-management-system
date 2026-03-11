const express = require('express');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/role');
const { createProject, getProjects } = require('../controllers/projectController');

const router = express.Router();

router.get('/', auth, getProjects);
router.post('/', auth, adminOnly, createProject);

module.exports = router;
