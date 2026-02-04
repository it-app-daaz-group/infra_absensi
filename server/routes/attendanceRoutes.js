const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken } = require('../middlewares/auth');

router.post('/checkin', verifyToken, attendanceController.checkIn);
router.post('/checkout', verifyToken, attendanceController.checkOut);
router.get('/history', verifyToken, attendanceController.getMyHistory);
router.get('/report', verifyToken, attendanceController.getAllAttendance);
router.get('/dashboard-stats', verifyToken, attendanceController.getDashboardStats);

module.exports = router;
