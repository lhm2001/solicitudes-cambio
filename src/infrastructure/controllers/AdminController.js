const ExchangeRateService = require('../../domain/services/ExchangeRateService');

class AdminController {
  constructor() {
    this.exchangeRateService = new ExchangeRateService();
  }

  async createExchangeRate(req, res) {
    try {
      const rate = await this.exchangeRateService.createRate(req.body, req.user._id);
      
      res.status(201).json({
        success: true,
        data: rate,
        message: 'Exchange rate created successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getCurrentRates(req, res) {
    try {
      const rates = await this.exchangeRateService.getCurrentRates();
      
      res.status(200).json({
        success: true,
        data: rates,
        message: 'Current exchange rates retrieved successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getAllRates(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const options = { page: parseInt(page), limit: parseInt(limit) };
      
      const result = await this.exchangeRateService.getAllRates(options);
      
      res.status(200).json({
        success: true,
        data: result,
        message: 'Exchange rates retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  async updateRate(req, res) {
    try {
      const { id } = req.params;
      const result = await this.exchangeRateService.updateRate(id, req.body, req.user._id);
      
      res.status(200).json({
        success: true,
        data: result,
        message: 'Exchange rate updated successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async deleteRate(req, res) {
    try {
      const { id } = req.params;
      await this.exchangeRateService.deleteRate(id);
      
      res.status(200).json({
        success: true,
        message: 'Exchange rate deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = AdminController;


