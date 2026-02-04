const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

// Routes
router.post('/', verifyToken, leaveController.createLeaveRequest);
router.get('/', verifyToken, verifyAdmin, leaveController.getAllLeaveRequests);
router.get('/my', verifyToken, leaveController.getMyLeaveRequests);
router.put('/:id/status', verifyToken, verifyAdmin, leaveController.updateLeaveStatus);

module.exports = router;
