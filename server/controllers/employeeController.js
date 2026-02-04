const { Employee, User, WorkSchedule, Department, Role } = require('../models');
const bcrypt = require('bcryptjs');

// Create new employee
exports.createEmployee = async (req, res) => {
    try {
        const { 
            nip, full_name, position, department_id, phone, join_date, schedule_id,
            create_user_account, username, password // Optional user account creation
        } = req.body;

        // Check if NIP exists
        const existingEmployee = await Employee.findOne({ where: { nip } });
        if (existingEmployee) {
            return res.status(400).json({ message: 'NIP already exists' });
        }

        // Handle Schedule
        let assignedScheduleId = schedule_id;
        if (!assignedScheduleId) {
             const defaultSchedule = await WorkSchedule.findOne({ where: { is_default: true } });
             if (defaultSchedule) {
                 assignedScheduleId = defaultSchedule.id;
             }
        }

        let userId = null;

        // If create_user_account is true, create User first
        if (create_user_account && username && password) {
            const hashedPassword = await bcrypt.hash(password, 8);
            
            // Find role 'karyawan'
            const roleKaryawan = await Role.findOne({ where: { name: 'karyawan' } });
            
            const user = await User.create({
                username,
                password: hashedPassword,
                role: 'karyawan',
                role_id: roleKaryawan ? roleKaryawan.id : null
            });
            userId = user.id;
        }
        
        // Get department name for legacy field (optional)
        let deptName = '';
        if (department_id) {
            const dept = await Department.findByPk(department_id);
            if (dept) deptName = dept.department_name;
        }

        const employee = await Employee.create({
            user_id: userId,
            nip,
            full_name,
            position,
            department: deptName, // Keep it for now
            department_id,
            phone,
            join_date,
            schedule_id: assignedScheduleId,
            is_active: true
        });

        res.status(201).json({ message: 'Employee created successfully', data: employee });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all employees
exports.getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.findAll({
            include: [
                { model: WorkSchedule, attributes: ['shift_name', 'start_time', 'end_time'] },
                { model: User, attributes: ['username', 'role'] },
                { model: Department, attributes: ['department_name'] }
            ]
        });
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get employee by ID
exports.getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id, {
            include: [
                { model: WorkSchedule },
                { model: User, attributes: ['username', 'email'] },
                { model: Department }
            ]
        });

        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        res.status(200).json(employee);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update employee
exports.updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);

        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }
        
        // If department_id is updated, sync the string field too
        if (req.body.department_id) {
             const dept = await Department.findByPk(req.body.department_id);
             if (dept) req.body.department = dept.department_name;
        }

        await employee.update(req.body);
        res.status(200).json({ message: 'Employee updated successfully', data: employee });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete employee (Soft Delete / Deactivate)
exports.deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);

        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        // We use is_active flag instead of hard delete
        await employee.update({ is_active: false });
        res.status(200).json({ message: 'Employee deactivated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
