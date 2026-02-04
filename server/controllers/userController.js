const { User, Role, AuditLog, Employee } = require('../models');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

// Helper for pagination
const getPagination = (page, size) => {
    const limit = size ? +size : 10;
    const offset = page ? page * limit : 0;
    return { limit, offset };
};

const getPagingData = (data, page, limit) => {
    const { count: totalItems, rows: users } = data;
    const currentPage = page ? +page : 0;
    const totalPages = Math.ceil(totalItems / limit);
    return { totalItems, users, totalPages, currentPage };
};

// Create User
exports.createUser = async (req, res) => {
    try {
        const { username, password, role_id } = req.body;

        // Validation
        if (!username || !password || !role_id) {
            return res.status(400).json({ message: 'Username, Password, and Role are required' });
        }

        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            return res.status(400).json({ message: 'Username already exists' });
        }

        const role = await Role.findByPk(role_id);
        if (!role) {
            return res.status(400).json({ message: 'Invalid Role ID' });
        }

        const hashedPassword = await bcrypt.hash(password, 8);

        const user = await User.create({
            username,
            password: hashedPassword,
            role: role.name, // Legacy support
            role_id
        });

        // Audit Log
        await AuditLog.create({
            user_id: req.user ? req.user.id : null,
            action: 'CREATE',
            entity: 'User',
            entity_id: user.id,
            new_values: JSON.stringify({ username, role_id }),
            ip_address: req.ip
        });

        res.status(201).json({ message: 'User created successfully', data: user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Users with Pagination, Search, Filter
exports.getAllUsers = async (req, res) => {
    try {
        const { page, size, search, role_id } = req.query;
        const { limit, offset } = getPagination(page, size);
        
        const condition = {};
        
        if (search) {
            condition.username = { [Op.like]: `%${search}%` };
        }

        if (role_id) {
            condition.role_id = role_id;
        }

        const data = await User.findAndCountAll({
            where: condition,
            limit,
            offset,
            include: [
                { model: Role, attributes: ['id', 'name', 'description'] },
                { model: Employee, attributes: ['full_name', 'nip'] }
            ],
            attributes: { exclude: ['password'] } // Don't return passwords
        });

        const response = getPagingData(data, page, limit);
        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get User By ID
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id, {
            include: [{ model: Role }],
            attributes: { exclude: ['password'] }
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update User
exports.updateUser = async (req, res) => {
    try {
        const { username, password, role_id } = req.body;
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const oldValues = JSON.stringify(user.toJSON());
        const updateData = {};

        if (username) updateData.username = username;
        if (role_id) {
            const role = await Role.findByPk(role_id);
            if (role) {
                updateData.role_id = role_id;
                updateData.role = role.name; // Legacy
            }
        }
        if (password) {
            updateData.password = await bcrypt.hash(password, 8);
        }

        await user.update(updateData);

        // Audit Log
        await AuditLog.create({
            user_id: req.user ? req.user.id : null,
            action: 'UPDATE',
            entity: 'User',
            entity_id: user.id,
            old_values: oldValues,
            new_values: JSON.stringify(updateData),
            ip_address: req.ip
        });

        res.status(200).json({ message: 'User updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete User
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const oldValues = JSON.stringify(user.toJSON());
        await user.destroy();

        // Audit Log
        await AuditLog.create({
            user_id: req.user ? req.user.id : null,
            action: 'DELETE',
            entity: 'User',
            entity_id: req.params.id,
            old_values: oldValues,
            ip_address: req.ip
        });

        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
