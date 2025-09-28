const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema({
  tipo_de_cambio: {
    type: String,
    enum: ['compra', 'venta'],
    required: true
  },
  tasa_de_cambio: {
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
    }
  },
  monto_enviar: {
    type: Number,
    required: true,
    min: 0.01
  },
  monto_recibir: {
    type: Number,
    required: true,
    min: 0.01
  },
  id_usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Index for efficient queries
exchangeRequestSchema.index({ id_usuario: 1, createdAt: -1 });

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);


