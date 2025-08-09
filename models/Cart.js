const { pool } = require('../config/database');

class Cart {
  static async addItem(userId, productId, quantity) {
    // Check if item already exists in cart
    const existingItem = await this.getItem(userId, productId);
    
    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity;
      const query = 'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?';
      
      try {
        const [result] = await pool.execute(query, [newQuantity, userId, productId]);
        return result.affectedRows > 0;
      } catch (error) {
        throw error;
      }
    } else {
      // Add new item
      const query = 'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)';
      
      try {
        const [result] = await pool.execute(query, [userId, productId, quantity]);
        return result.insertId;
      } catch (error) {
        throw error;
      }
    }
  }

  static async getItem(userId, productId) {
    const query = 'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?';
    
    try {
      const [rows] = await pool.execute(query, [userId, productId]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async getCart(userId) {
    const query = `
      SELECT ci.*, p.name, p.price, p.image_url, p.stock 
      FROM cart_items ci 
      JOIN products p ON ci.product_id = p.id 
      WHERE ci.user_id = ?
    `;
    
    try {
      const [rows] = await pool.execute(query, [userId]);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async updateQuantity(userId, productId, quantity) {
    if (quantity <= 0) {
      return await this.removeItem(userId, productId);
    }
    
    const query = 'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?';
    
    try {
      const [result] = await pool.execute(query, [quantity, userId, productId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async removeItem(userId, productId) {
    const query = 'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?';
    
    try {
      const [result] = await pool.execute(query, [userId, productId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async clearCart(userId) {
    const query = 'DELETE FROM cart_items WHERE user_id = ?';
    
    try {
      const [result] = await pool.execute(query, [userId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async getCartTotal(userId) {
    const query = `
      SELECT SUM(ci.quantity * p.price) as total 
      FROM cart_items ci 
      JOIN products p ON ci.product_id = p.id 
      WHERE ci.user_id = ?
    `;
    
    try {
      const [rows] = await pool.execute(query, [userId]);
      return rows[0].total || 0;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Cart; 