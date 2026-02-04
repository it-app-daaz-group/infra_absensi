const { Role, Permission, RolePermission, AuditLog } = require('../models');

// Get All Roles with Permissions
exports.getAllRoles = async (req, res) => {
    try {
        const roles = await Role.findAll({
            include: [{ model: Permission, through: { attributes: [] } }]
        });
        res.status(200).json(roles);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Permissions
exports.getAllPermissions = async (req, res) => {
    try {
        const permissions = await Permission.findAll();
        res.status(200).json(permissions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create Role
exports.createRole = async (req, res) => {
    try {
        const { name, description, permissions } = req.body; // permissions is array of IDs

        if (!name) {
            return res.status(400).json({ message: 'Role name is required' });
        }

        const role = await Role.create({ name, description });

        if (permissions && permissions.length > 0) {
            await role.setPermissions(permissions);
        }

        // Audit Log
        await AuditLog.create({
            user_id: req.user ? req.user.id : null,
            action: 'CREATE',
            entity: 'Role',
            entity_id: role.id,
            new_values: JSON.stringify(req.body),
            ip_address: req.ip
        });

        const newRole = await Role.findByPk(role.id, {
            include: [{ model: Permission, through: { attributes: [] } }]
        });

        res.status(201).json({ message: 'Role created successfully', data: newRole });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Role
exports.updateRole = async (req, res) => {
    try {
        const { name, description, permissions } = req.body;
        const role = await Role.findByPk(req.params.id);

        if (!role) {
            return res.status(404).json({ message: 'Role not found' });
        }

        const oldValues = JSON.stringify(role.toJSON());

        await role.update({ name, description });

        if (permissions) {
            await role.setPermissions(permissions);
        }

        // Audit Log
        await AuditLog.create({
            user_id: req.user ? req.user.id : null,
            action: 'UPDATE',
            entity: 'Role',
            entity_id: role.id,
            old_values: oldValues,
            new_values: JSON.stringify(req.body),
            ip_address: req.ip
        });

        res.status(200).json({ message: 'Role updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Role
exports.deleteRole = async (req, res) => {
    try {
        const role = await Role.findByPk(req.params.id);

        if (!role) {
            return res.status(404).json({ message: 'Role not found' });
        }

        // Prevent deleting Admin role
        if (role.name === 'admin') {
            return res.status(400).json({ message: 'Cannot delete Admin role' });
        }

        const oldValues = JSON.stringify(role.toJSON());
        await role.destroy();

        // Audit Log
        await AuditLog.create({
            user_id: req.user ? req.user.id : null,
            action: 'DELETE',
            entity: 'Role',
            entity_id: req.params.id,
            old_values: oldValues,
            ip_address: req.ip
        });

        res.status(200).json({ message: 'Role deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
