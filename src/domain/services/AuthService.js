const jwt = require('jsonwebtoken');
const UserRepository = require('../repositories/UserRepository');
const EmailService = require('./EmailService');

class AuthService {
  constructor() {
    this.userRepository = new UserRepository();
    this.emailService = new EmailService();
  }

  async register(userData) {
    const { email, password, role = 'user' } = userData;

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Create new user
    const user = await this.userRepository.create({ email, password, role });

    // Send welcome email
    try {
      if (process.env.NODE_ENV !== 'test') {
        await this.emailService.sendWelcomeEmail(email);
      } else {
        console.log(`Welcome email would be sent to ${email} (test mode)`);
      }
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      // Don't throw error, user registration should still succeed
    }

    return user;
  }

  async login(email, password) {
    // Find user by email
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new Error('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = this.generateToken(user);

    return {
      user: user.toJSON(),
      token
    };
  }

  generateToken(user) {
    const payload = {
      id: user._id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  async getUserById(id) {
    return await this.userRepository.findById(id);
  }
}

module.exports = AuthService;


