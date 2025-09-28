// MongoDB initialization script
db = db.getSiblingDB('casa_cambio');

// Create collections
db.createCollection('users');
db.createCollection('exchange_rates');
db.createCollection('exchange_requests');

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.exchange_rates.createIndex({ isActive: 1 });
db.exchange_requests.createIndex({ id_usuario: 1 });
db.exchange_requests.createIndex({ createdAt: -1 });

// Insert initial admin user (password: admin123)
db.users.insertOne({
  email: 'admin@casa-cambio.com',
  password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // admin123
  role: 'admin',
  createdAt: new Date(),
  updatedAt: new Date()
});

print('Database initialized successfully');


