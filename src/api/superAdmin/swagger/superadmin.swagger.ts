/**
 * @swagger
 * /api/super-admin:
 *   post:
 *     summary: Create super admin
 *     tags:
 *       - SuperAdmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       201:
 *         description: Super admin created successfully
 *       409:
 *         description: Super admin already exists
 */

/**
 * @swagger
 * /api/super-admin/login:
 *   post:
 *     summary: Super Admin login
 *     description: Login API for super admin
 *     tags:
 *       - SuperAdmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: superadmin@yopmail.com
 *               password:
 *                 type: string
 *                 example: superAdmin@123
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Validation or authentication error
 */

/**
 * @swagger
 * /api/super-admin/deactivate-admin-user:
 *   post:
 *     summary: Deactivate admin and all invited nurses
 *     tags:
 *       - SuperAdmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - adminId
 *             properties:
 *               adminId:
 *                 type: string
 *                 example: 64f1c2e9b1a2c3d4e5f67890
 *     responses:
 *       200:
 *         description: Admin and nurses deactivated successfully
 *       403:
 *         description: Only super admin can perform this action
 *       404:
 *         description: Admin not found
 */

/**
 * @swagger
 * /api/super-admin/activate-admin-user:
 *   post:
 *     summary: Activate admin user
 *     tags:
 *       - SuperAdmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - adminId
 *             properties:
 *               adminId:
 *                 type: string
 *                 example: 64f1c2e9b1a2c3d4e5f67890
 *     responses:
 *       200:
 *         description: Admin activated successfully
 *       403:
 *         description: Only super admin can perform this action
 *       404:
 *         description: Admin not found
 */