const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth'); // Corrected path

// Routes
router.get('/', verifyToken, scheduleController.getAllSchedules);
router.post('/', verifyToken, verifyAdmin, scheduleController.createSchedule);
router.put('/:id', verifyToken, verifyAdmin, scheduleController.updateSchedule);
router.delete('/:id', verifyToken, verifyAdmin, scheduleController.deleteSchedule);

module.exports = router;
