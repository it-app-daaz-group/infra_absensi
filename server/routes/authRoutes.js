const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register); // Only for initial setup or admin
router.post('/login', authController.login);

module.exports = router;
