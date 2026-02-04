const { AttendanceLog, Employee, WorkSchedule, Department } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment'); // You might need to install moment or use native Date

// Check In
exports.checkIn = async (req, res) => {
    try {
        const { employee_id } = req.body; // In real app, get from req.user.employeeId
        
        // 1. Validate Employee
        const employee = await Employee.findByPk(employee_id, {
            include: [{ model: WorkSchedule }]
        });
        
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        const today = new Date().toISOString().split('T')[0];
        
        // 2. Check duplicate check-in
        const existingLog = await AttendanceLog.findOne({
            where: {
                employee_id,
                date: today
            }
        });

        if (existingLog) {
            return res.status(400).json({ message: 'Already checked in for today' });
        }

        // 3. Determine Status (On Time / Late)
        let schedule = employee.WorkSchedule;
        
        // Fallback to default schedule if none assigned
        if (!schedule) {
            schedule = await WorkSchedule.findOne({ where: { is_default: true } });
        }

        // If still no schedule, use hardcoded default (Safety net)
        if (!schedule) {
            schedule = {
                start_time: '08:00:00',
                late_tolerance_minutes: 15
            };
        }

        const now = new Date();
        const scheduleStart = new Date(`${today}T${schedule.start_time}`);
        const lateLimit = new Date(scheduleStart.getTime() + schedule.late_tolerance_minutes * 60000);
        
        let status = 'hadir';
        if (now > lateLimit) {
            status = 'terlambat';
        }

        // 4. Create Log
        const log = await AttendanceLog.create({
            employee_id,
            date: today,
            check_in_time: now,
            status
        });

        res.status(200).json({ message: 'Check-in successful', data: log });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Check Out
exports.checkOut = async (req, res) => {
    try {
        const { employee_id, notes } = req.body;
        const today = new Date().toISOString().split('T')[0];

        const log = await AttendanceLog.findOne({
            where: {
                employee_id,
                date: today
            }
        });

        if (!log) {
            return res.status(404).json({ message: 'No check-in record found for today' });
        }

        if (log.check_out_time) {
            return res.status(400).json({ message: 'Already checked out' });
        }

        await log.update({
            check_out_time: new Date(),
            notes: notes || log.notes
        });

        res.status(200).json({ message: 'Check-out successful', data: log });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get My Attendance History
exports.getMyHistory = async (req, res) => {
    try {
        const { employeeId } = req.query; // Or from token
        
        const logs = await AttendanceLog.findAll({
            where: { employee_id: employeeId },
            order: [['date', 'DESC']]
        });
        
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Dashboard Stats
exports.getDashboardStats = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        // Total Employees
        const totalEmployees = await Employee.count();

        // Attendance Today
        const attendanceToday = await AttendanceLog.findAll({
            where: { date: today }
        });

        const presentCount = attendanceToday.length;
        const lateCount = attendanceToday.filter(log => log.status === 'terlambat').length;
        const onTimeCount = attendanceToday.filter(log => log.status === 'hadir').length;
        const absentCount = totalEmployees - presentCount;

        // Recent Activities (Limit 5)
        const recentActivities = await AttendanceLog.findAll({
            limit: 5,
            order: [['createdAt', 'DESC']],
            include: [{
                model: Employee,
                attributes: ['full_name', 'position']
            }]
        });

        res.status(200).json({
            summary: {
                totalEmployees,
                present: presentCount,
                late: lateCount,
                onTime: onTimeCount,
                absent: absentCount > 0 ? absentCount : 0
            },
            recentActivities
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Attendance for Report
exports.getAllAttendance = async (req, res) => {
    try {
        const { startDate, endDate, employeeId } = req.query;
        
        let whereClause = {};

        // Date Range Filter
        if (startDate && endDate) {
            whereClause.date = {
                [Op.between]: [startDate, endDate]
            };
        } else if (startDate) {
             whereClause.date = {
                [Op.gte]: startDate
            };
        } else if (endDate) {
             whereClause.date = {
                [Op.lte]: endDate
            };
        }

        // Employee Filter
        if (employeeId) {
            whereClause.employee_id = employeeId;
        }

        const logs = await AttendanceLog.findAll({
            where: whereClause,
            include: [{ 
                model: Employee,
                attributes: ['full_name', 'nip', 'department', 'position'],
                include: [{ model: Department, attributes: ['department_name'] }]
            }],
            order: [['date', 'DESC'], [Employee, 'full_name', 'ASC']]
        });

        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
