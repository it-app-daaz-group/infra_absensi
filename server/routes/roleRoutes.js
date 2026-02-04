const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const { verifyToken, checkPermission } = require('../middlewares/auth');

/**
 * @swagger
 * tags:
 *   name: Roles
 *   description: Role management API
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Role:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the role
 *         name:
 *           type: string
 *           description: The role name
 *         description:
 *           type: string
 *           description: The role description
 *       example:
 *         name: admin
 *         description: Administrator
 */

router.use(verifyToken);

/**
 * @swagger
 * /roles:
 *   get:
 *     summary: Returns the list of all roles
 *     tags: [Roles]
 *     responses:
 *       200:
 *         description: The list of the roles
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Role'
 */
router.get('/', checkPermission('view_roles'), roleController.getAllRoles);

/**
 * @swagger
 * /roles/permissions:
 *   get:
 *     summary: Returns the list of all permissions
 *     tags: [Roles]
 *     responses:
 *       200:
 *         description: The list of the permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   name:
 *                     type: string
 *                   description:
 *                     type: string
 */
router.get('/permissions', checkPermission('view_roles'), roleController.getAllPermissions);

/**
 * @swagger
 * /roles:
 *   post:
 *     summary: Create a new role
 *     tags: [Roles]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       201:
 *         description: The role was successfully created
 */
router.post('/', checkPermission('manage_roles'), roleController.createRole);

/**
 * @swagger
 * /roles/{id}:
 *   put:
 *     summary: Update the role by the id
 *     tags: [Roles]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The role id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: The role was updated
 */
router.put('/:id', checkPermission('manage_roles'), roleController.updateRole);

/**
 * @swagger
 * /roles/{id}:
 *   delete:
 *     summary: Remove the role by id
 *     tags: [Roles]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The role id
 *     responses:
 *       200:
 *         description: The role was deleted
 */
router.delete('/:id', checkPermission('manage_roles'), roleController.deleteRole);

module.exports = router;
