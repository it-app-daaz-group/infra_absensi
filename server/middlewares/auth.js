const jwt = require('jsonwebtoken');
const { User, Role, Permission } = require('../models');

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(403).json({ message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET);
        req.user = decoded; // Contains id, username, role (string), role_id (if updated in token)
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
};

// Legacy support + New RBAC
const verifyAdmin = (req, res, next) => {
    verifyToken(req, res, () => {
        // Allow if role string is admin/hr OR if we implement permission check later
        if (req.user.role === 'admin' || req.user.role === 'hr') {
            next();
        } else {
            res.status(403).json({ message: 'Require Admin or HR Role' });
        }
    });
};

// New: Check Permission
const checkPermission = (requiredPermission) => {
    return async (req, res, next) => {
        // Ensure verifyToken runs first
        // We can wrap it or assume it's used in chain: router.get('/', verifyToken, checkPermission('x'), ...)
        
        try {
            if (!req.user) {
                 return res.status(401).json({ message: 'Unauthorized' });
            }

            // Fetch user with Role and Permissions
            const user = await User.findByPk(req.user.id, {
                include: {
                    model: Role,
                    include: {
                        model: Permission,
                        through: { attributes: [] } // Hide join table
                    }
                }
            });

            if (!user || !user.Role) {
                 return res.status(403).json({ message: 'Access Denied: No Role Assigned' });
            }

            // Super Admin Bypass
            if (user.Role.name === 'admin') {
                return next();
            }

            const hasPermission = user.Role.Permissions.some(p => p.name === requiredPermission);
            if (hasPermission) {
                next();
            } else {
                res.status(403).json({ message: `Access Denied: Requires permission ${requiredPermission}` });
            }
        } catch (error) {
            console.error('Permission Check Error:', error);
            res.status(500).json({ message: 'Internal Server Error' });
        }
    };
};

module.exports = { verifyToken, verifyAdmin, checkPermission };
