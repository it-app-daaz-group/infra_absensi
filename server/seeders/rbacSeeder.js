const { Role, Permission, User } = require('../models');

const seedRBAC = async () => {
    try {
        console.log('Seeding RBAC...');

        // 1. Create Default Permissions
        const permissionsList = [
            'manage_users', 'view_users',
            'manage_roles', 'view_roles',
            'manage_employees', 'view_employees',
            'manage_schedules', 'view_schedules',
            'manage_departments', 'view_departments',
            'manage_leaves', 'view_leaves', 'approve_leaves',
            'view_reports',
            'view_own_attendance'
        ];

        const permissionMap = {};
        for (const perm of permissionsList) {
            const [p] = await Permission.findOrCreate({
                where: { name: perm },
                defaults: { description: perm.replace('_', ' ') }
            });
            permissionMap[perm] = p;
        }

        // 2. Create Default Roles
        const roles = [
            { name: 'admin', description: 'Administrator with full access' },
            { name: 'hr', description: 'Human Resources' },
            { name: 'karyawan', description: 'Regular Employee' }
        ];

        for (const r of roles) {
            const [role] = await Role.findOrCreate({
                where: { name: r.name },
                defaults: { description: r.description }
            });

            // 3. Assign Permissions
            if (r.name === 'admin') {
                await role.setPermissions(Object.values(permissionMap));
            } else if (r.name === 'hr') {
                const hrPerms = [
                    'manage_employees', 'view_employees',
                    'manage_schedules', 'view_schedules',
                    'manage_departments', 'view_departments',
                    'manage_leaves', 'view_leaves', 'approve_leaves',
                    'view_reports', 'view_users'
                ];
                const permsToAssign = hrPerms.map(name => permissionMap[name]).filter(Boolean);
                await role.setPermissions(permsToAssign);
            } else if (r.name === 'karyawan') {
                const empPerms = ['view_own_attendance', 'view_leaves'];
                const permsToAssign = empPerms.map(name => permissionMap[name]).filter(Boolean);
                await role.setPermissions(permsToAssign);
            }

            // 4. Update Existing Users (Migration)
            // Find users with legacy role string matching this role name
            // and update their role_id if not set
            const users = await User.findAll({ where: { role: r.name, role_id: null } });
            for (const user of users) {
                user.role_id = role.id;
                await user.save();
            }
        }

        console.log('RBAC Seeding Completed');
    } catch (error) {
        console.error('RBAC Seeding Failed:', error);
    }
};

module.exports = seedRBAC;
