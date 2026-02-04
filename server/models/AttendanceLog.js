const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Employee = require('./Employee');

const AttendanceLog = sequelize.define('AttendanceLog', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    employee_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Employee,
            key: 'id'
        }
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    check_in_time: {
        type: DataTypes.DATE
    },
    check_out_time: {
        type: DataTypes.DATE
    },
    status: {
        type: DataTypes.ENUM('hadir', 'sakit', 'izin', 'alpha', 'terlambat'),
        defaultValue: 'alpha'
    },
    notes: {
        type: DataTypes.TEXT
    }
}, {
    tableName: 'attendance_logs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = AttendanceLog;
