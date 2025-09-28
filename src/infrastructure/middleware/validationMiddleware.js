const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }
    
    next();
  };
};

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin').optional()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const exchangeRequestSchema = Joi.object({
  tipo_de_cambio: Joi.string().valid('compra', 'venta').required(),
  monto_enviar: Joi.number().positive().precision(2).required()
});

const exchangeRateSchema = Joi.object({
  purchase_price: Joi.number().positive().precision(4).required(),
  sale_price: Joi.number().positive().precision(4).required(),
  purchase_price_comparative: Joi.number().positive().precision(4).required(),
  sale_price_comparative: Joi.number().positive().precision(4).required(),
  purchase_price_paralelo: Joi.number().positive().precision(4).required(),
  sale_price_paralelo: Joi.number().positive().precision(4).required()
});

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  exchangeRequestSchema,
  exchangeRateSchema
};


