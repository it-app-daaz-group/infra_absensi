const request = require('supertest');
const express = require('express');
const { User, Role } = require('../models');

// Mock Auth Middleware
jest.mock('../middlewares/auth', () => ({
    verifyToken: (req, res, next) => {
        req.user = { id: 1, role: 'admin', role_id: 1 };
        next();
    },
    checkPermission: (perm) => (req, res, next) => next(),
    verifyAdmin: (req, res, next) => next()
}));

const userController = require('../controllers/userController');
const app = express();
app.use(express.json());
app.get('/users', userController.getAllUsers);
app.post('/users', userController.createUser);

describe('User Management API', () => {
    
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // Mock User.findAndCountAll
    it('should get all users', async () => {
        User.findAndCountAll = jest.fn().mockResolvedValue({
            count: 1,
            rows: [{ id: 1, username: 'testuser', role: 'admin' }]
        });

        const res = await request(app).get('/users');
        expect(res.statusCode).toEqual(200);
        expect(res.body.users.length).toBe(1);
    });

    // Mock User.create and Role.findByPk
    it('should create a new user', async () => {
        const userData = { username: 'newuser', password: 'password123', role_id: 1 };
        
        Role.findByPk = jest.fn().mockResolvedValue({ id: 1, name: 'admin' });
        User.findOne = jest.fn().mockResolvedValue(null);
        User.create = jest.fn().mockResolvedValue({ id: 2, ...userData, role: 'admin' });

        // Mock AuditLog
        const { AuditLog } = require('../models');
        AuditLog.create = jest.fn().mockResolvedValue({});

        const res = await request(app).post('/users').send(userData);
        expect(res.statusCode).toEqual(201);
        expect(res.body.data.username).toBe('newuser');
    });

    it('should fail to create user if username exists', async () => {
        const userData = { username: 'existing', password: 'password123', role_id: 1 };
        
        User.findOne = jest.fn().mockResolvedValue({ id: 1, username: 'existing' });

        const res = await request(app).post('/users').send(userData);
        expect(res.statusCode).toEqual(400);
        expect(res.body.message).toBe('Username already exists');
    });
});
