const { pool } = require('../config/database');

class Product {
  static async create(productData) {
    const { name, description, price, stock, image_url, category_id } = productData;
    
    const query = `
      INSERT INTO products (name, description, price, stock, image_url, category_id, created_at) 
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;
    
    try {
      const [result] = await pool.execute(query, [name, description, price, stock, image_url, category_id]);
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async findAll(options = {}) {
    let query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE 1=1
    `;
    const params = [];

    if (options.category_id) {
      query += ' AND p.category_id = ?';
      params.push(options.category_id);
    }

    if (options.search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      const searchTerm = `%${options.search}%`;
      params.push(searchTerm, searchTerm);
    }

    if (options.minPrice) {
      query += ' AND p.price >= ?';
      params.push(options.minPrice);
    }

    if (options.maxPrice) {
      query += ' AND p.price <= ?';
      params.push(options.maxPrice);
    }

    query += ' ORDER BY p.created_at DESC';

    if (options.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
    }

    try {
      const [rows] = await pool.execute(query, params);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.id = ?
    `;
    
    try {
      const [rows] = await pool.execute(query, [id]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async update(id, productData) {
    const { name, description, price, stock, image_url, category_id } = productData;
    
    const query = `
      UPDATE products 
      SET name = ?, description = ?, price = ?, stock = ?, image_url = ?, category_id = ? 
      WHERE id = ?
    `;
    
    try {
      const [result] = await pool.execute(query, [name, description, price, stock, image_url, category_id, id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM products WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async updateStock(id, quantity) {
    const query = 'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?';
    
    try {
      const [result] = await pool.execute(query, [quantity, id, quantity]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async getFeatured(limit = 8) {
    const query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.stock > 0 
      ORDER BY p.created_at DESC 
      LIMIT ?
    `;
    
    try {
      // const [rows] = await pool.execute(query, [limit]);
      const [rows] = await pool.execute(query, [ String(limit) ]);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async getLowStock(threshold = 10) {
    const query = 'SELECT * FROM products WHERE stock <= ? ORDER BY stock ASC';
    
    try {
      const [rows] = await pool.execute(query, [threshold]);
      return rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Product; 