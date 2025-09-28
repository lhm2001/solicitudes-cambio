const express = require('express');
const AuthController = require('../controllers/AuthController');
const { validate, registerSchema, loginSchema } = require('../middleware/validationMiddleware');

const router = express.Router();
const authController = new AuthController();

// POST /api/auth/register
router.post('/register', validate(registerSchema), authController.register.bind(authController));

// POST /api/auth/login
router.post('/login', validate(loginSchema), authController.login.bind(authController));

module.exports = router;


