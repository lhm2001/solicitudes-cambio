const express = require('express');
const ExchangeController = require('../controllers/ExchangeController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { validate, exchangeRequestSchema } = require('../middleware/validationMiddleware');

const router = express.Router();
const exchangeController = new ExchangeController();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// POST /api/exchange/requests
router.post('/requests', validate(exchangeRequestSchema), exchangeController.createRequest.bind(exchangeController));

// GET /api/exchange/requests
router.get('/requests', exchangeController.getUserRequests.bind(exchangeController));

// GET /api/exchange/requests/:id
router.get('/requests/:id', exchangeController.getRequest.bind(exchangeController));

// DELETE /api/exchange/requests/:id
router.delete('/requests/:id', exchangeController.deleteRequest.bind(exchangeController));

module.exports = router;


