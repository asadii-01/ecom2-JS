const { pool } = require('../config/database');

class Order {
  static async create(userId, totalAmount) {
    const query = 'INSERT INTO orders (user_id, total_amount, status, created_at) VALUES (?, ?, ?, NOW())';
    
    try {
      const [result] = await pool.execute(query, [userId, totalAmount, 'pending']);
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async addOrderItem(orderId, productId, quantity, price) {
    const query = 'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)';
    
    try {
      const [result] = await pool.execute(query, [orderId, productId, quantity, price]);
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = `
      SELECT o.*, u.name as user_name, u.email 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      WHERE o.id = ?
    `;
    
    try {
      const [rows] = await pool.execute(query, [id]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async getOrderItems(orderId) {
    const query = `
      SELECT oi.*, p.name, p.image_url 
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = ?
    `;
    
    try {
      const [rows] = await pool.execute(query, [orderId]);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async getUserOrders(userId) {
    const query = `
      SELECT o.*, COUNT(oi.id) as item_count 
      FROM orders o 
      LEFT JOIN order_items oi ON o.id = oi.order_id 
      WHERE o.user_id = ? 
      GROUP BY o.id 
      ORDER BY o.created_at DESC
    `;
    
    try {
      const [rows] = await pool.execute(query, [userId]);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async getAllOrders() {
    const query = `
      SELECT o.*, u.name as user_name, u.email, COUNT(oi.id) as item_count 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      LEFT JOIN order_items oi ON o.id = oi.order_id 
      GROUP BY o.id 
      ORDER BY o.created_at DESC
    `;
    
    try {
      const [rows] = await pool.execute(query);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async updateStatus(orderId, status) {
    const query = 'UPDATE orders SET status = ? WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [status, orderId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async getOrderStats() {
    const query = `
      SELECT 
        COUNT(*) as total_orders,
        SUM(total_amount) as total_revenue,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_orders
      FROM orders
    `;
    
    try {
      const [rows] = await pool.execute(query);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async getRecentOrders(limit = 10) {
    const query = `
      SELECT o.*, u.name as user_name, COUNT(oi.id) as item_count 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      LEFT JOIN order_items oi ON o.id = oi.order_id 
      GROUP BY o.id 
      ORDER BY o.created_at DESC 
      LIMIT ?
    `;
    
    try {
      //const [rows] = await pool.execute(query, [limit]);
      const [rows] = await pool.execute(query, [ String(limit) ]);
      return rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Order; 