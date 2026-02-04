const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

// Protect all routes with verifyToken, and restrict modification to Admin/HR
router.get('/', verifyToken, employeeController.getAllEmployees);
router.get('/:id', verifyToken, employeeController.getEmployeeById);
router.post('/', verifyAdmin, employeeController.createEmployee);
router.put('/:id', verifyAdmin, employeeController.updateEmployee);
router.delete('/:id', verifyAdmin, employeeController.deleteEmployee);

module.exports = router;
