const request = require('supertest');
const express = require('express');
const { Role, Permission } = require('../models');

// Mock Auth Middleware
jest.mock('../middlewares/auth', () => ({
    verifyToken: (req, res, next) => {
        req.user = { id: 1, role: 'admin', role_id: 1 };
        next();
    },
    checkPermission: (perm) => (req, res, next) => next(),
    verifyAdmin: (req, res, next) => next()
}));

const roleController = require('../controllers/roleController');
const app = express();
app.use(express.json());

// Routes
app.get('/roles', roleController.getAllRoles);
app.post('/roles', roleController.createRole);
app.put('/roles/:id', roleController.updateRole);

describe('Role Management API', () => {
    
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should get all roles', async () => {
        Role.findAll = jest.fn().mockResolvedValue([
            { id: 1, name: 'admin', Permissions: [] },
            { id: 2, name: 'hr', Permissions: [] }
        ]);

        const res = await request(app).get('/roles');
        expect(res.statusCode).toEqual(200);
        expect(res.body.length).toBe(2);
    });

    it('should create a new role with permissions', async () => {
        const roleData = { name: 'manager', description: 'Manager Role', permissions: [1, 2] };
        
        Role.create = jest.fn().mockResolvedValue({ 
            id: 3, 
            name: 'manager', 
            setPermissions: jest.fn().mockResolvedValue(true)
        });

        Role.findByPk = jest.fn().mockResolvedValue({
            id: 3,
            name: 'manager',
            Permissions: []
        });
        
        // Mock AuditLog
        const { AuditLog } = require('../models');
        AuditLog.create = jest.fn().mockResolvedValue({});

        const res = await request(app).post('/roles').send(roleData);
        expect(res.statusCode).toEqual(201);
        expect(res.body.data.name).toBe('manager');
    });

    it('should update role permissions', async () => {
        const roleData = { name: 'hr_updated', permissions: [3] };
        const mockRole = {
            id: 2,
            name: 'hr',
            update: jest.fn().mockResolvedValue(true),
            setPermissions: jest.fn().mockResolvedValue(true),
            toJSON: jest.fn().mockReturnValue({ id: 2, name: 'hr' })
        };

        Role.findByPk = jest.fn().mockResolvedValue(mockRole);
        
        // Mock AuditLog
        const { AuditLog } = require('../models');
        AuditLog.create = jest.fn().mockResolvedValue({});

        const res = await request(app).put('/roles/2').send(roleData);
        expect(res.statusCode).toEqual(200);
        expect(mockRole.setPermissions).toHaveBeenCalledWith([3]);
    });
});
