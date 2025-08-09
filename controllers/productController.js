const Product = require('../models/Product');

class ProductController {
  static async getAllProducts(req, res) {
    try {
      const { search, category_id, minPrice, maxPrice, limit } = req.query;
      
      const options = {
        search,
        category_id: category_id ? parseInt(category_id) : null,
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null,
        limit: limit ? parseInt(limit) : null
      };

      const products = await Product.findAll(options);
      res.json({ products });
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getProductById(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findById(id);
      
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json({ product });
    } catch (error) {
      console.error('Get product error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getFeaturedProducts(req, res) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 8;
      const products = await Product.getFeatured(limit);
      res.json({ products });
    } catch (error) {
      console.error('Get featured products error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async createProduct(req, res) {
    try {
      const { name, description, price, stock, image_url, category_id } = req.body;

      // Validate input
      if (!name || !description || !price || stock === undefined || !category_id) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      const productId = await Product.create({
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        image_url,
        category_id: parseInt(category_id)
      });

      const product = await Product.findById(productId);
      res.status(201).json({
        message: 'Product created successfully',
        product
      });
    } catch (error) {
      console.error('Create product error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const { name, description, price, stock, image_url, category_id } = req.body;

      // Check if product exists
      const existingProduct = await Product.findById(id);
      if (!existingProduct) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const success = await Product.update(id, {
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        image_url,
        category_id: parseInt(category_id)
      });

      if (!success) {
        return res.status(500).json({ error: 'Failed to update product' });
      }

      const product = await Product.findById(id);
      res.json({
        message: 'Product updated successfully',
        product
      });
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async deleteProduct(req, res) {
    try {
      const { id } = req.params;

      // Check if product exists
      const existingProduct = await Product.findById(id);
      if (!existingProduct) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const success = await Product.delete(id);
      if (!success) {
        return res.status(500).json({ error: 'Failed to delete product' });
      }

      res.json({ message: 'Product deleted successfully' });
    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async searchProducts(req, res) {
    try {
      const { q, category_id, minPrice, maxPrice, sortBy, sortOrder } = req.query;
      
      const options = {
        search: q,
        category_id: category_id ? parseInt(category_id) : null,
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null
      };

      let products = await Product.findAll(options);

      // Sort products if specified
      if (sortBy && sortOrder) {
        products.sort((a, b) => {
          let aVal = a[sortBy];
          let bVal = b[sortBy];
          
          if (sortBy === 'price') {
            aVal = parseFloat(aVal);
            bVal = parseFloat(bVal);
          }
          
          if (sortOrder === 'desc') {
            return bVal - aVal;
          } else {
            return aVal - bVal;
          }
        });
      }

      res.json({ products });
    } catch (error) {
      console.error('Search products error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getLowStockProducts(req, res) {
    try {
      const threshold = req.query.threshold ? parseInt(req.query.threshold) : 10;
      const products = await Product.getLowStock(threshold);
      res.json({ products });
    } catch (error) {
      console.error('Get low stock products error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = ProductController; 