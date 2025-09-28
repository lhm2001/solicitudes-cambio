const ExchangeRate = require('../entities/ExchangeRate');

class ExchangeRateRepository {
  async create(rateData) {
    const rate = new ExchangeRate(rateData);
    return await rate.save();
  }

  async findActive() {
    return await ExchangeRate.findOne({ isActive: true });
  }

  async findById(id) {
    return await ExchangeRate.findById(id);
  }

  async update(id, updateData) {
    return await ExchangeRate.findByIdAndUpdate(id, updateData, { new: true });
  }

  async delete(id) {
    return await ExchangeRate.findByIdAndDelete(id);
  }

  async findAll(filters = {}, options = {}) {
    const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    const rates = await ExchangeRate.find(filters)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'email');

    const total = await ExchangeRate.countDocuments(filters);

    return {
      rates,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async deactivateAll() {
    return await ExchangeRate.updateMany({}, { isActive: false });
  }
}

module.exports = ExchangeRateRepository;


