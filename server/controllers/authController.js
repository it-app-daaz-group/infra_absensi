const { User, Employee } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        const { username, password, role } = req.body;
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 8);
        
        const user = await User.create({
            username,
            password: hashedPassword,
            role
        });

        res.status(201).json({ message: 'User registered successfully', userId: user.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const user = await User.findOne({ where: { username } });
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const passwordIsValid = await bcrypt.compare(password, user.password);
        
        if (!passwordIsValid) {
            return res.status(401).json({ message: 'Invalid Password' });
        }
        
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
            expiresIn: 86400 // 24 hours
        });

        // Get Employee info if exists
        const employee = await Employee.findOne({ where: { user_id: user.id } });
        
        res.status(200).json({
            id: user.id,
            username: user.username,
            role: user.role,
            accessToken: token,
            employeeId: employee ? employee.id : null,
            employeeName: employee ? employee.full_name : null
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
