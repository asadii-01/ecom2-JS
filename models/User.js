const { pool } = require('../config/database');
const bcrypt = require('bcrypt');

class User {
  static async create(userData) {
    const { name, email, password, address, phone } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const query = `
      INSERT INTO users (name, email, password, address, phone, created_at) 
      VALUES (?, ?, ?, ?, ?, NOW())
    `;
    
    try {
      const [result] = await pool.execute(query, [name, email, hashedPassword, address, phone]);
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ?';
    try {
      const [rows] = await pool.execute(query, [email]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = 'SELECT id, name, email, is_admin, address, phone, created_at FROM users WHERE id = ?';
    try {
      const [rows] = await pool.execute(query, [id]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async updateProfile(userId, userData) {
    const { name, address, phone } = userData;
    const query = 'UPDATE users SET name = ?, address = ?, phone = ? WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [name, address, phone, userId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async changePassword(userId, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const query = 'UPDATE users SET password = ? WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [hashedPassword, userId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async verifyPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }

  static async getAllUsers() {
    const query = 'SELECT id, name, email, is_admin, created_at FROM users ORDER BY created_at DESC';
    try {
      const [rows] = await pool.execute(query);
      return rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = User; 