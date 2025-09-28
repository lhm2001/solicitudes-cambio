const express = require('express');
const AdminController = require('../controllers/AdminController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { validate, exchangeRateSchema } = require('../middleware/validationMiddleware');

const router = express.Router();
const adminController = new AdminController();

// Apply authentication and admin middleware to all routes
router.use(authMiddleware);
router.use(adminMiddleware);

// GET /api/admin/rates/current
router.get('/rates/current', adminController.getCurrentRates.bind(adminController));

// GET /api/admin/rates
router.get('/rates', adminController.getAllRates.bind(adminController));

// POST /api/admin/rates
router.post('/rates', validate(exchangeRateSchema), adminController.createExchangeRate.bind(adminController));

// PUT /api/admin/rates/:id
router.put('/rates/:id', adminController.updateRate.bind(adminController));

// DELETE /api/admin/rates/:id
router.delete('/rates/:id', adminController.deleteRate.bind(adminController));

module.exports = router;


