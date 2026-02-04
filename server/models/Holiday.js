const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Holiday = sequelize.define('Holiday', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        unique: true
    },
    description: {
        type: DataTypes.STRING(100),
        allowNull: false
    }
}, {
    tableName: 'holidays',
    timestamps: false
});

module.exports = Holiday;
