const sequelize = require('../config/database');
const User = require('./User');
const Employee = require('./Employee');
const WorkSchedule = require('./WorkSchedule');
const AttendanceLog = require('./AttendanceLog');
const Holiday = require('./Holiday');
const LeaveRequest = require('./LeaveRequest');
const Department = require('./Department');
const Role = require('./Role');
const Permission = require('./Permission');
const RolePermission = require('./RolePermission');
const AuditLog = require('./AuditLog');

// Define Associations
User.hasOne(Employee, { foreignKey: 'user_id', onDelete: 'SET NULL' });
Employee.belongsTo(User, { foreignKey: 'user_id' });

// RBAC Associations
User.belongsTo(Role, { foreignKey: 'role_id' });
Role.hasMany(User, { foreignKey: 'role_id' });

Role.belongsToMany(Permission, { through: RolePermission, foreignKey: 'role_id', otherKey: 'permission_id' });
Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'permission_id', otherKey: 'role_id' });

WorkSchedule.hasMany(Employee, { foreignKey: 'schedule_id' });
Employee.belongsTo(WorkSchedule, { foreignKey: 'schedule_id' });

Department.hasMany(Employee, { foreignKey: 'department_id' });
Employee.belongsTo(Department, { foreignKey: 'department_id' });

Employee.hasMany(AttendanceLog, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
AttendanceLog.belongsTo(Employee, { foreignKey: 'employee_id' });

Employee.hasMany(LeaveRequest, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
LeaveRequest.belongsTo(Employee, { foreignKey: 'employee_id' });

// Audit Log Association
User.hasMany(AuditLog, { foreignKey: 'user_id' });
AuditLog.belongsTo(User, { foreignKey: 'user_id' });

module.exports = {
    sequelize,
    User,
    Employee,
    WorkSchedule,
    AttendanceLog,
    Holiday,
    LeaveRequest,
    Department,
    Role,
    Permission,
    RolePermission,
    AuditLog
};
