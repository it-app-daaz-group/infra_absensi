const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

// Routes
router.get('/', verifyToken, departmentController.getAllDepartments);
router.post('/', verifyToken, verifyAdmin, departmentController.createDepartment);
router.put('/:id', verifyToken, verifyAdmin, departmentController.updateDepartment);
router.delete('/:id', verifyToken, verifyAdmin, departmentController.deleteDepartment);

module.exports = router;
