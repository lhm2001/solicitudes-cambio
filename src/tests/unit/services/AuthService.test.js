const AuthService = require('../../../domain/services/AuthService');
const UserRepository = require('../../../domain/repositories/UserRepository');

// Mock dependencies
jest.mock('../../../domain/repositories/UserRepository');
jest.mock('../../../domain/services/EmailService');

describe('AuthService', () => {
  let authService;
  let mockUserRepository;

  beforeEach(() => {
    mockUserRepository = new UserRepository();
    authService = new AuthService();
    authService.userRepository = mockUserRepository;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123'
      };

      const mockUser = {
        _id: 'user123',
        email: userData.email,
        role: 'user',
        toJSON: jest.fn().mockReturnValue({
          _id: 'user123',
          email: userData.email,
          role: 'user'
        })
      };

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(mockUser);

      const result = await authService.register(userData);

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(userData.email);
      expect(mockUserRepository.create).toHaveBeenCalledWith(userData);
      expect(result).toEqual(mockUser);
    });

    it('should throw error if user already exists', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123'
      };

      const existingUser = { _id: 'user123', email: userData.email };
      mockUserRepository.findByEmail.mockResolvedValue(existingUser);

      await expect(authService.register(userData)).rejects.toThrow('User already exists with this email');
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const email = 'test@example.com';
      const password = 'password123';

      const mockUser = {
        _id: 'user123',
        email,
        role: 'user',
        isActive: true,
        comparePassword: jest.fn().mockResolvedValue(true),
        toJSON: jest.fn().mockReturnValue({
          _id: 'user123',
          email,
          role: 'user'
        })
      };

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      const result = await authService.login(email, password);

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(email);
      expect(mockUser.comparePassword).toHaveBeenCalledWith(password);
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
    });

    it('should throw error for invalid credentials', async () => {
      const email = 'test@example.com';
      const password = 'wrongpassword';

      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(authService.login(email, password)).rejects.toThrow('Invalid credentials');
    });
  });

  describe('generateToken', () => {
    it('should generate a valid JWT token', () => {
      const user = {
        _id: 'user123',
        email: 'test@example.com',
        role: 'user'
      };

      const token = authService.generateToken(user);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });
  });
});


