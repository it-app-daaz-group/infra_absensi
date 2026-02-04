const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const WorkSchedule = require('./WorkSchedule');
const Department = require('./Department');

const Employee = sequelize.define('Employee', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        unique: true,
        references: {
            model: User,
            key: 'id'
        }
    },
    nip: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    },
    full_name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    position: {
        type: DataTypes.STRING(50)
    },
    department: {
        type: DataTypes.STRING(50)
    },
    department_id: {
        type: DataTypes.INTEGER,
        references: {
            model: Department,
            key: 'id'
        }
    },
    phone: {
        type: DataTypes.STRING(15)
    },
    join_date: {
        type: DataTypes.DATEONLY
    },
    schedule_id: {
        type: DataTypes.INTEGER,
        references: {
            model: WorkSchedule,
            key: 'id'
        }
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'employees',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = Employee;
