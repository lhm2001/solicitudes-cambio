const ExchangeRequestService = require('../../domain/services/ExchangeRequestService');

class ExchangeController {
  constructor() {
    this.exchangeRequestService = new ExchangeRequestService();
  }

  async createRequest(req, res) {
    try {
      const exchangeRequest = await this.exchangeRequestService.createRequest(req.body, req.user._id);
      
      res.status(201).json({
        success: true,
        data: exchangeRequest,
        message: 'Exchange request created successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getUserRequests(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const options = { page: parseInt(page), limit: parseInt(limit) };
      
      const result = await this.exchangeRequestService.getUserRequests(req.user._id, options);
      
      res.status(200).json({
        success: true,
        data: result,
        message: 'User exchange requests retrieved successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getRequest(req, res) {
    try {
      const { id } = req.params;
      const request = await this.exchangeRequestService.getRequestById(id, req.user._id);
      
      res.status(200).json({
        success: true,
        data: request,
        message: 'Exchange request retrieved successfully'
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message
      });
    }
  }

  async deleteRequest(req, res) {
    try {
      const { id } = req.params;
      await this.exchangeRequestService.deleteRequest(id, req.user._id);
      
      res.status(200).json({
        success: true,
        message: 'Exchange request deleted successfully'
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = ExchangeController;


