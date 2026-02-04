const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Employee = require('./Employee');

const LeaveRequest = sequelize.define('LeaveRequest', {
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
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    end_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    leave_type: {
        type: DataTypes.ENUM('sakit', 'izin', 'cuti_tahunan', 'lainnya'),
        allowNull: false
    },
    reason: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        defaultValue: 'pending'
    },
    document_url: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'leave_requests',
    timestamps: true
});

LeaveRequest.belongsTo(Employee, { foreignKey: 'employee_id' });
Employee.hasMany(LeaveRequest, { foreignKey: 'employee_id' });

module.exports = LeaveRequest;
