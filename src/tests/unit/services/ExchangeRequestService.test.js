const ExchangeRequestService = require('../../../domain/services/ExchangeRequestService');
const ExchangeRequestRepository = require('../../../domain/repositories/ExchangeRequestRepository');
const ExchangeRateService = require('../../../domain/services/ExchangeRateService');

// Mock dependencies
jest.mock('../../../domain/repositories/ExchangeRequestRepository');
jest.mock('../../../domain/services/ExchangeRateService');

describe('ExchangeRequestService', () => {
  let exchangeRequestService;
  let mockExchangeRequestRepository;
  let mockExchangeRateService;

  beforeEach(() => {
    mockExchangeRequestRepository = new ExchangeRequestRepository();
    mockExchangeRateService = new ExchangeRateService();
    
    exchangeRequestService = new ExchangeRequestService();
    exchangeRequestService.exchangeRequestRepository = mockExchangeRequestRepository;
    exchangeRequestService.exchangeRateService = mockExchangeRateService;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createRequest', () => {
    it('should create exchange request for compra successfully', async () => {
      const requestData = {
        tipo_de_cambio: 'compra',
        monto_enviar: 100
      };
      const userId = 'user123';

      const mockRates = {
        _id: 'rate123',
        purchase_price: 3.68,
        sale_price: 3.816
      };

      const mockRequest = {
        _id: 'request123',
        ...requestData,
        monto_recibir: 368,
        id_usuario: userId
      };

      mockExchangeRateService.getActiveRate.mockResolvedValue(mockRates);
      mockExchangeRequestRepository.create.mockResolvedValue(mockRequest);

      const result = await exchangeRequestService.createRequest(requestData, userId);

      expect(mockExchangeRateService.getActiveRate).toHaveBeenCalled();
      expect(mockExchangeRequestRepository.create).toHaveBeenCalledWith({
        tipo_de_cambio: 'compra',
        tasa_de_cambio: {
          _id: 'rate123',
          purchase_price: 3.68,
          sale_price: 3.816
        },
        monto_enviar: 100,
        monto_recibir: 368,
        id_usuario: userId
      });
      expect(result).toEqual(mockRequest);
    });

    it('should create exchange request for venta successfully', async () => {
      const requestData = {
        tipo_de_cambio: 'venta',
        monto_enviar: 100
      };
      const userId = 'user123';

      const mockRates = {
        _id: 'rate123',
        purchase_price: 3.68,
        sale_price: 3.816
      };

      const mockRequest = {
        _id: 'request123',
        ...requestData,
        monto_recibir: 26.21, // 100 / 3.816
        id_usuario: userId
      };

      mockExchangeRateService.getActiveRate.mockResolvedValue(mockRates);
      mockExchangeRequestRepository.create.mockResolvedValue(mockRequest);

      const result = await exchangeRequestService.createRequest(requestData, userId);

      expect(result.monto_recibir).toBeCloseTo(26.21, 2);
    });

    it('should throw error for invalid exchange type', async () => {
      const requestData = {
        tipo_de_cambio: 'invalid',
        monto_enviar: 100
      };
      const userId = 'user123';

      await expect(exchangeRequestService.createRequest(requestData, userId))
        .rejects.toThrow('Invalid exchange type. Must be "compra" or "venta"');
    });

    it('should throw error for invalid amount', async () => {
      const requestData = {
        tipo_de_cambio: 'compra',
        monto_enviar: -100
      };
      const userId = 'user123';

      await expect(exchangeRequestService.createRequest(requestData, userId))
        .rejects.toThrow('Amount must be greater than 0');
    });
  });

  describe('getUserRequests', () => {
    it('should get user requests successfully', async () => {
      const userId = 'user123';
      const options = { page: 1, limit: 10 };

      const mockResult = {
        requests: [{ _id: 'request123' }],
        pagination: { page: 1, limit: 10, total: 1, pages: 1 }
      };

      mockExchangeRequestRepository.findByUserId.mockResolvedValue(mockResult);

      const result = await exchangeRequestService.getUserRequests(userId, options);

      expect(mockExchangeRequestRepository.findByUserId).toHaveBeenCalledWith(userId, options);
      expect(result).toEqual(mockResult);
    });
  });

  describe('deleteRequest', () => {
    it('should delete user request successfully', async () => {
      const requestId = 'request123';
      const userId = 'user123';

      const mockRequest = {
        _id: requestId,
        id_usuario: userId
      };

      mockExchangeRequestRepository.findById.mockResolvedValue(mockRequest);
      mockExchangeRequestRepository.delete.mockResolvedValue(true);

      await exchangeRequestService.deleteRequest(requestId, userId);

      expect(mockExchangeRequestRepository.findById).toHaveBeenCalledWith(requestId);
      expect(mockExchangeRequestRepository.delete).toHaveBeenCalledWith(requestId);
    });

    it('should throw error if request not found', async () => {
      const requestId = 'request123';
      const userId = 'user123';

      mockExchangeRequestRepository.findById.mockResolvedValue(null);

      await expect(exchangeRequestService.deleteRequest(requestId, userId))
        .rejects.toThrow('Exchange request not found');
    });

    it('should throw error if user does not own request', async () => {
      const requestId = 'request123';
      const userId = 'user123';

      const mockRequest = {
        _id: requestId,
        id_usuario: 'otheruser'
      };

      mockExchangeRequestRepository.findById.mockResolvedValue(mockRequest);

      await expect(exchangeRequestService.deleteRequest(requestId, userId))
        .rejects.toThrow('Access denied');
    });
  });
});


