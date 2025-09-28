const axios = require('axios');
const ExchangeRateRepository = require('../repositories/ExchangeRateRepository');

class ExchangeRateService {
  constructor() {
    this.exchangeRateRepository = new ExchangeRateRepository();
  }

  async getCurrentRates() {
    try {
      const response = await axios.get(process.env.EXTERNAL_API_URL);
      
      if (response.data.error || !response.data.data) {
        throw new Error('Failed to fetch rates from external API');
      }

      return response.data.data;
    } catch (error) {
      console.error('Error fetching external rates:', error);
      throw new Error('Failed to fetch current exchange rates');
    }
  }

  async createRate(rateData, userId) {
    const { purchase_price, sale_price } = rateData;

    // Validate rates
    if (purchase_price <= 0 || sale_price <= 0) {
      throw new Error('Exchange rates must be positive numbers');
    }

    if (sale_price <= purchase_price) {
      throw new Error('Sale price must be higher than purchase price');
    }

    // Create new rate (this will automatically deactivate others)
    const rate = await this.exchangeRateRepository.create({
      ...rateData,
      createdBy: userId
    });

    return rate;
  }

  async getActiveRate() {
    const activeRate = await this.exchangeRateRepository.findActive();
    
    if (!activeRate) {
      // If no active rate in DB, fetch from external API
      const externalRates = await this.getCurrentRates();
      return {
        _id: externalRates._id,
        purchase_price: externalRates.purchase_price,
        sale_price: externalRates.sale_price
      };
    }

    return {
      _id: activeRate._id,
      purchase_price: activeRate.purchase_price,
      sale_price: activeRate.sale_price
    };
  }

  async getAllRates(options = {}) {
    return await this.exchangeRateRepository.findAll({}, options);
  }

  async updateRate(id, updateData, userId) {
    const rate = await this.exchangeRateRepository.findById(id);
    
    if (!rate) {
      throw new Error('Exchange rate not found');
    }

    // If activating this rate, deactivate others
    if (updateData.isActive) {
      await this.exchangeRateRepository.deactivateAll();
    }

    return await this.exchangeRateRepository.update(id, {
      ...updateData,
      updatedBy: userId
    });
  }

  async deleteRate(id) {
    const rate = await this.exchangeRateRepository.findById(id);
    
    if (!rate) {
      throw new Error('Exchange rate not found');
    }

    return await this.exchangeRateRepository.delete(id);
  }
}

module.exports = ExchangeRateService;


