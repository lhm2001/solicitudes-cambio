// Test setup file
const mongoose = require('mongoose');

// Set test environment
process.env.NODE_ENV = 'test';
process.env.PORT = 0; // Puerto dinámico para pruebas
process.env.JWT_SECRET = 'test-secret-key';
process.env.MONGODB_URI = 'mongodb://admin:password123@localhost:27017/casa_cambio_test?authSource=admin';

// Global test timeout
jest.setTimeout(30000);

// Setup and teardown
beforeAll(async () => {
  // Connect to test database
  await mongoose.connect(process.env.MONGODB_URI);
});

afterAll(async () => {
  // Clean up and disconnect
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

afterEach(async () => {
  // Clean up collections after each test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    try {
      // Delete all documents from the collection
      await collection.deleteMany({});
      // Reset auto-increment counters if any
      await collection.dropIndexes();
    } catch (error) {
      // Ignore errors for non-existent collections or indexes
      if (!error.message.includes('ns not found') && !error.message.includes('index not found')) {
        console.log(`Error cleaning collection ${key}:`, error.message);
      }
    }
  }
});


