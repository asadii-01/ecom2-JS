const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const path = require('path');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 3306
};

async function setupDatabase() {
  let connection;
  
  try {
    // Connect to MySQL server
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL server');

    // Create database if it doesn't exist
    const dbName = process.env.DB_NAME || 'ecommerce_db';
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`Database '${dbName}' created or already exists`);
    await connection.end();

    // Reconnect, now specifying the database
    const dbConnection = await mysql.createConnection({
      ...dbConfig,
      database: dbName
    });

    // Create tables
    await createTables(dbConnection);
    console.log('All tables created successfully');

    // Insert seed data
    await insertSeedData(dbConnection);
    console.log('Seed data inserted successfully');

    console.log('Database setup completed successfully!');
    
  } catch (error) {
    console.error('Database setup failed:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function createTables(connection) {
  // Drop tables in reverse dependency order to avoid FK errors
  await connection.execute('SET FOREIGN_KEY_CHECKS = 0');
  await connection.execute('DROP TABLE IF EXISTS discounts');
  await connection.execute('DROP TABLE IF EXISTS reviews');
  await connection.execute('DROP TABLE IF EXISTS returns');
  await connection.execute('DROP TABLE IF EXISTS order_items');
  await connection.execute('DROP TABLE IF EXISTS orders');
  await connection.execute('DROP TABLE IF EXISTS cart_items');
  await connection.execute('DROP TABLE IF EXISTS products');
  await connection.execute('DROP TABLE IF EXISTS categories');
  await connection.execute('DROP TABLE IF EXISTS users');
  await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

  // Create users table
  await connection.execute(`
    CREATE TABLE users (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      is_admin BOOLEAN DEFAULT FALSE,
      address TEXT,
      phone VARCHAR(20),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  // Create categories table
  await connection.execute(`
    CREATE TABLE categories (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(100) NOT NULL
    ) ENGINE=InnoDB
  `);

  // Create products table
  await connection.execute(`
    CREATE TABLE products (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(200) NOT NULL,
      description TEXT,
      price DECIMAL(10,2) NOT NULL,
      stock INT NOT NULL DEFAULT 0,
      image_url VARCHAR(500),
      category_id INT UNSIGNED,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    ) ENGINE=InnoDB
  `);

  // Create cart_items table
  await connection.execute(`
    CREATE TABLE cart_items (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
      user_id INT UNSIGNED NOT NULL,
      product_id INT UNSIGNED NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE KEY unique_cart_item (user_id, product_id)
    ) ENGINE=InnoDB
  `);

  // Create orders table
  await connection.execute(`
    CREATE TABLE orders (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
      user_id INT UNSIGNED NOT NULL,
      total_amount DECIMAL(10,2) NOT NULL,
      status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  // Create order_items table
  await connection.execute(`
    CREATE TABLE order_items (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
      order_id INT UNSIGNED NOT NULL,
      product_id INT UNSIGNED NOT NULL,
      quantity INT NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  // Create returns table
  await connection.execute(`
    CREATE TABLE returns (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
      order_id INT UNSIGNED NOT NULL,
      product_id INT UNSIGNED NOT NULL,
      reason TEXT,
      status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  // Create reviews table
  await connection.execute(`
    CREATE TABLE reviews (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
      user_id INT UNSIGNED NOT NULL,
      product_id INT UNSIGNED NOT NULL,
      rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE KEY unique_review (user_id, product_id)
    ) ENGINE=InnoDB
  `);

  // Create discounts table
  await connection.execute(`
    CREATE TABLE discounts (
      id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
      product_id INT UNSIGNED,
      discount_percent DECIMAL(5,2) NOT NULL,
      valid_until TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);
}

async function insertSeedData(connection) {
  // Insert categories
  const categories = [
    { name: 'Electronics' },
    { name: 'Clothing' },
    { name: 'Books' },
    { name: 'Home & Garden' },
    { name: 'Sports' },
    { name: 'Beauty' }
  ];

  for (const category of categories) {
    await connection.execute(
      'INSERT IGNORE INTO categories (name) VALUES (?)',
      [category.name]
    );
  }

  // Insert sample products
  const products = [
    {
      name: 'iPhone 13 Pro',
      description: 'Latest iPhone with advanced camera system and A15 Bionic chip',
      price: 999.99,
      stock: 50,
      image_url: 'https://via.placeholder.com/300x300?text=iPhone+13+Pro',
      category_id: 1
    },
    {
      name: 'Samsung Galaxy S21',
      description: 'Premium Android smartphone with 5G capability',
      price: 799.99,
      stock: 45,
      image_url: 'https://via.placeholder.com/300x300?text=Samsung+Galaxy+S21',
      category_id: 1
    },
    {
      name: 'Nike Air Max 270',
      description: 'Comfortable running shoes with Air Max technology',
      price: 129.99,
      stock: 100,
      image_url: 'https://via.placeholder.com/300x300?text=Nike+Air+Max+270',
      category_id: 5
    },
    {
      name: 'Adidas Ultraboost 21',
      description: 'High-performance running shoes with Boost technology',
      price: 179.99,
      stock: 75,
      image_url: 'https://via.placeholder.com/300x300?text=Adidas+Ultraboost+21',
      category_id: 5
    },
    {
      name: 'The Great Gatsby',
      description: 'Classic American novel by F. Scott Fitzgerald',
      price: 12.99,
      stock: 200,
      image_url: 'https://via.placeholder.com/300x300?text=The+Great+Gatsby',
      category_id: 3
    },
    {
      name: 'To Kill a Mockingbird',
      description: 'Harper Lee\'s masterpiece about justice and racism',
      price: 14.99,
      stock: 150,
      image_url: 'https://via.placeholder.com/300x300?text=To+Kill+a+Mockingbird',
      category_id: 3
    },
    {
      name: 'Coffee Maker',
      description: 'Programmable coffee maker with 12-cup capacity',
      price: 89.99,
      stock: 30,
      image_url: 'https://via.placeholder.com/300x300?text=Coffee+Maker',
      category_id: 4
    },
    {
      name: 'Bluetooth Headphones',
      description: 'Wireless headphones with noise cancellation',
      price: 199.99,
      stock: 60,
      image_url: 'https://via.placeholder.com/300x300?text=Bluetooth+Headphones',
      category_id: 1
    },
    {
      name: 'Yoga Mat',
      description: 'Non-slip yoga mat for home workouts',
      price: 29.99,
      stock: 120,
      image_url: 'https://via.placeholder.com/300x300?text=Yoga+Mat',
      category_id: 5
    },
    {
      name: 'Face Cream',
      description: 'Hydrating face cream with natural ingredients',
      price: 24.99,
      stock: 80,
      image_url: 'https://via.placeholder.com/300x300?text=Face+Cream',
      category_id: 6
    }
  ];

  for (const product of products) {
    await connection.execute(
      'INSERT IGNORE INTO products (name, description, price, stock, image_url, category_id) VALUES (?, ?, ?, ?, ?, ?)',
      [product.name, product.description, product.price, product.stock, product.image_url, product.category_id]
    );
  }

  // Insert admin user
  const bcrypt = require('bcrypt');
  const adminPassword = await bcrypt.hash('admin123', 10);
  
  await connection.execute(
    'INSERT IGNORE INTO users (name, email, password, is_admin) VALUES (?, ?, ?, ?)',
    ['Admin User', 'admin@example.com', adminPassword, true]
  );

  // Insert regular user
  const userPassword = await bcrypt.hash('user123', 10);
  
  await connection.execute(
    'INSERT IGNORE INTO users (name, email, password, is_admin) VALUES (?, ?, ?, ?)',
    ['John Doe', 'user@example.com', userPassword, false]
  );
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase }; 