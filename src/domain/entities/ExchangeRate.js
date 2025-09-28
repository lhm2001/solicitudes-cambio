const mongoose = require('mongoose');

const exchangeRateSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },
  purchase_price: {
    type: Number,
    required: true,
    min: 0
  },
  sale_price: {
    type: Number,
    required: true,
    min: 0
  },
  purchase_price_comparative: {
    type: Number,
    required: true,
    min: 0
  },
  sale_price_comparative: {
    type: Number,
    required: true,
    min: 0
  },
  purchase_price_paralelo: {
    type: Number,
    required: true,
    min: 0
  },
  sale_price_paralelo: {
    type: Number,
    required: true,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Ensure only one active rate exists
exchangeRateSchema.pre('save', async function(next) {
  if (this.isActive && this.isNew) {
    // Deactivate all other rates
    await this.constructor.updateMany(
      { _id: { $ne: this._id } },
      { isActive: false }
    );
  }
  next();
});

module.exports = mongoose.model('ExchangeRate', exchangeRateSchema);


