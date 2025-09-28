const ExchangeRequest = require('../entities/ExchangeRequest');

class ExchangeRequestRepository {
  async create(requestData) {
    const request = new ExchangeRequest(requestData);
    return await request.save();
  }

  async findById(id) {
    return await ExchangeRequest.findById(id);
  }

  async findByUserId(userId, options = {}) {
    const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    const requests = await ExchangeRequest.find({ id_usuario: userId })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('id_usuario', 'email');

    const total = await ExchangeRequest.countDocuments({ id_usuario: userId });

    return {
      requests,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async update(id, updateData) {
    return await ExchangeRequest.findByIdAndUpdate(id, updateData, { new: true });
  }

  async delete(id) {
    return await ExchangeRequest.findByIdAndDelete(id);
  }

  async findAll(filters = {}, options = {}) {
    const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    const requests = await ExchangeRequest.find(filters)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('id_usuario', 'email');

    const total = await ExchangeRequest.countDocuments(filters);

    return {
      requests,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

module.exports = ExchangeRequestRepository;


