const request = require('supertest');
const app = require('../../index');
const User = require('../../domain/entities/User');
const ExchangeRequest = require('../../domain/entities/ExchangeRequest');

describe('Exchange Integration Tests', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    // Clean up collections
    await User.deleteMany({});
    await ExchangeRequest.deleteMany({});

    // Create a test user and get auth token
    const userData = {
      email: 'test2@example.com',
      password: 'password123'
    };

    // Try to register user, but handle case where user might already exist
    let registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData);

    // If registration fails due to duplicate, try to login instead
    if (registerResponse.status !== 201) {
      console.log('Register failed, trying login:', registerResponse.status, registerResponse.body);
      // User might already exist, try to login
      registerResponse = await request(app)
        .post('/api/auth/login')
        .send(userData);
      
      if (registerResponse.status !== 200) {
        throw new Error('Both registration and login failed in test setup');
      }
    }

    // Get auth token from successful registration or login
    let authResponse;
    if (registerResponse.status === 201) {
      // Registration successful, need to login to get token
      authResponse = await request(app)
        .post('/api/auth/login')
        .send(userData);
    } else {
      // Login was successful
      authResponse = registerResponse;
    }
    
    // Debug: mostrar respuesta si falla
    if (!authResponse.body.success || !authResponse.body.data) {
      console.log('Auth response:', authResponse.status, authResponse.body);
      throw new Error('Authentication failed in test setup');
    }

    authToken = authResponse.body.data.token;
    userId = authResponse.body.data.user._id;
  });

  describe('POST /api/exchange/requests', () => {
    it('should create exchange request successfully', async () => {
      const requestData = {
        tipo_de_cambio: 'compra',
        monto_enviar: 100
      };

      const response = await request(app)
        .post('/api/exchange/requests')
        .set('Authorization', `Bearer ${authToken}`)
        .send(requestData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.tipo_de_cambio).toBe(requestData.tipo_de_cambio);
      expect(response.body.data.monto_enviar).toBe(requestData.monto_enviar);
      expect(response.body.data.monto_recibir).toBeDefined();
      expect(response.body.data.id_usuario).toBe(userId);
    });

    it('should return error for invalid exchange type', async () => {
      const requestData = {
        tipo_de_cambio: 'invalid',
        monto_enviar: 100
      };

      const response = await request(app)
        .post('/api/exchange/requests')
        .set('Authorization', `Bearer ${authToken}`)
        .send(requestData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return error for negative amount', async () => {
      const requestData = {
        tipo_de_cambio: 'compra',
        monto_enviar: -100
      };

      const response = await request(app)
        .post('/api/exchange/requests')
        .set('Authorization', `Bearer ${authToken}`)
        .send(requestData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return error without authentication', async () => {
      const requestData = {
        tipo_de_cambio: 'compra',
        monto_enviar: 100
      };

      const response = await request(app)
        .post('/api/exchange/requests')
        .send(requestData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/exchange/requests', () => {
    beforeEach(async () => {
      // Create some test exchange requests
      const requests = [
        {
          tipo_de_cambio: 'compra',
          monto_enviar: 100,
          monto_recibir: 368,
          id_usuario: userId,
          tasa_de_cambio: {
            _id: 'rate123',
            purchase_price: 3.68,
            sale_price: 3.816
          }
        },
        {
          tipo_de_cambio: 'venta',
          monto_enviar: 200,
          monto_recibir: 52.42,
          id_usuario: userId,
          tasa_de_cambio: {
            _id: 'rate123',
            purchase_price: 3.68,
            sale_price: 3.816
          }
        }
      ];

      await ExchangeRequest.insertMany(requests);
    });

    it('should get user exchange requests successfully', async () => {
      const response = await request(app)
        .get('/api/exchange/requests')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requests).toHaveLength(2);
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should return error without authentication', async () => {
      const response = await request(app)
        .get('/api/exchange/requests')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/exchange/requests/:id', () => {
    let requestId;

    beforeEach(async () => {
      // Create a test exchange request
      const request = new ExchangeRequest({
        tipo_de_cambio: 'compra',
        monto_enviar: 100,
        monto_recibir: 368,
        id_usuario: userId,
        tasa_de_cambio: {
          _id: 'rate123',
          purchase_price: 3.68,
          sale_price: 3.816
        }
      });

      const savedRequest = await request.save();
      requestId = savedRequest._id;
    });

    it('should delete exchange request successfully', async () => {
      const response = await request(app)
        .delete(`/api/exchange/requests/${requestId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should return error for non-existent request', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .delete(`/api/exchange/requests/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return error without authentication', async () => {
      const response = await request(app)
        .delete(`/api/exchange/requests/${requestId}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});


