const ExchangeRequestRepository = require('../repositories/ExchangeRequestRepository');
const ExchangeRateService = require('./ExchangeRateService');

class ExchangeRequestService {
  constructor() {
    this.exchangeRequestRepository = new ExchangeRequestRepository();
    this.exchangeRateService = new ExchangeRateService();
  }

  async createRequest(requestData, userId) {
    const { tipo_de_cambio, monto_enviar } = requestData;

    // Validate input
    if (!['compra', 'venta'].includes(tipo_de_cambio)) {
      throw new Error('Invalid exchange type. Must be "compra" or "venta"');
    }

    if (monto_enviar <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    // Get current exchange rates
    const currentRates = await this.exchangeRateService.getActiveRate();

    // Calculate amount to receive
    let monto_recibir;
    if (tipo_de_cambio === 'compra') {
      // For purchase: monto_recibir = monto_enviar * purchase_price
      monto_recibir = monto_enviar * currentRates.purchase_price;
    } else {
      // For sale: monto_recibir = monto_enviar / sale_price
      monto_recibir = monto_enviar / currentRates.sale_price;
    }

    // Round to 2 decimal places
    monto_recibir = Math.round(monto_recibir * 100) / 100;

    // Create exchange request
    const exchangeRequest = await this.exchangeRequestRepository.create({
      tipo_de_cambio,
      tasa_de_cambio: {
        _id: currentRates._id,
        purchase_price: currentRates.purchase_price,
        sale_price: currentRates.sale_price
      },
      monto_enviar,
      monto_recibir,
      id_usuario: userId
    });

    return exchangeRequest;
  }

  async getUserRequests(userId, options = {}) {
    return await this.exchangeRequestRepository.findByUserId(userId, options);
  }

  async getRequestById(id, userId) {
    const request = await this.exchangeRequestRepository.findById(id);
    
    if (!request) {
      throw new Error('Exchange request not found');
    }

    // Check if user owns this request or is admin
    if (request.id_usuario.toString() !== userId.toString()) {
      throw new Error('Access denied');
    }

    return request;
  }

  async deleteRequest(id, userId) {
    const request = await this.exchangeRequestRepository.findById(id);
    
    if (!request) {
      throw new Error('Exchange request not found');
    }

    // Check if user owns this request
    if (request.id_usuario.toString() !== userId.toString()) {
      throw new Error('Access denied');
    }

    return await this.exchangeRequestRepository.delete(id);
  }

  async getAllRequests(options = {}) {
    return await this.exchangeRequestRepository.findAll({}, options);
  }

  async updateRequestStatus(id, status, userId) {
    const request = await this.exchangeRequestRepository.findById(id);
    
    if (!request) {
      throw new Error('Exchange request not found');
    }

    if (!['pending', 'completed', 'cancelled'].includes(status)) {
      throw new Error('Invalid status');
    }

    return await this.exchangeRequestRepository.update(id, { status });
  }
}

module.exports = ExchangeRequestService;


