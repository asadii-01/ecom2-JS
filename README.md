# ShopEase - Full-Stack eCommerce Website

A complete eCommerce website built with Node.js, Express, MySQL, and Vanilla JavaScript. Features a modern, responsive design with comprehensive admin functionality.

## 🚀 Features

### Customer Features
- **User Authentication**: Secure login/signup with bcrypt password hashing
- **Product Browsing**: Browse products with search and filter functionality
- **Shopping Cart**: Add, remove, and update cart items
- **Order Management**: Place orders and view order history
- **Product Reviews**: Rate and review products
- **Responsive Design**: Mobile-friendly interface

### Admin Features
- **Dashboard**: View sales statistics and recent orders
- **Product Management**: Add, edit, and delete products
- **Order Management**: Update order status and view all orders
- **User Management**: View all registered users
- **Inventory Tracking**: Monitor low stock products

### Technical Features
- **RESTful API**: Clean API design with proper HTTP methods
- **Session Management**: Secure user sessions with express-session
- **Database**: MySQL with proper relationships and constraints
- **Security**: Password hashing, input validation, and SQL injection prevention
- **Responsive UI**: Modern CSS with mobile-first design

## 🛠️ Tech Stack

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **MySQL**: Database
- **bcrypt**: Password hashing
- **express-session**: Session management
- **dotenv**: Environment configuration

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with Flexbox and Grid
- **Vanilla JavaScript**: No frameworks, pure JS
- **Responsive Design**: Mobile-first approach

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v14 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn** package manager

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ecommerce-website
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory:
```bash
cp env.example .env
```

Edit the `.env` file with your database credentials:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ecommerce_db
DB_PORT=3306

# Server Configuration
PORT=3000
NODE_ENV=development

# Session Configuration
SESSION_SECRET=your_session_secret_key_here

# File Upload Configuration
UPLOAD_PATH=./public/uploads
```

### 4. Database Setup
Run the database setup script to create tables and seed data:
```bash
npm run setup
```

This will:
- Create the database if it doesn't exist
- Create all required tables
- Insert sample categories and products
- Create admin and test user accounts

### 5. Start the Application
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The application will be available at `http://localhost:3000`

## 👥 Default Accounts

After running the setup script, you'll have these default accounts:

### Admin Account
- **Email**: admin@example.com
- **Password**: admin123

### Test User Account
- **Email**: user@example.com
- **Password**: user123

## 📁 Project Structure

```
ecommerce-website/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   ├── authController.js     # Authentication logic
│   └── productController.js  # Product management logic
├── models/
│   ├── User.js              # User model
│   ├── Product.js           # Product model
│   ├── Cart.js              # Cart model
│   └── Order.js             # Order model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── products.js          # Product routes
│   ├── cart.js              # Cart routes
│   ├── orders.js            # Order routes
│   ├── admin.js             # Admin routes
│   ├── reviews.js           # Review routes
│   └── categories.js        # Category routes
├── setup/
│   └── database.js          # Database setup and seeding
├── public/
│   ├── css/
│   │   └── style.css        # Main stylesheet
│   ├── js/
│   │   └── app.js           # Main JavaScript file
│   ├── index.html           # Homepage
│   ├── products.html        # Product listing
│   ├── product-details.html # Product details
│   ├── cart.html            # Shopping cart
│   ├── login.html           # Login page
│   ├── signup.html          # Signup page
│   ├── orders.html          # Order history
│   └── admin.html           # Admin dashboard
├── app.js                   # Main application file
├── package.json             # Dependencies and scripts
├── env.example              # Environment variables example
└── README.md               # This file
```

## 🗄️ Database Schema

### Tables
- **users**: User accounts and authentication
- **categories**: Product categories
- **products**: Product information
- **cart_items**: Shopping cart items
- **orders**: Order information
- **order_items**: Individual items in orders
- **reviews**: Product reviews and ratings
- **returns**: Return requests
- **discounts**: Product discounts

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/check` - Check authentication status

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product details
- `GET /api/products/featured` - Get featured products
- `POST /api/products` - Add new product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update/:productId` - Update cart item
- `DELETE /api/cart/remove/:productId` - Remove item from cart

### Orders
- `POST /api/orders/create` - Create new order
- `GET /api/orders/my-orders` - Get user's orders
- `GET /api/orders/:id` - Get order details

### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/low-stock` - Get low stock products

## 🎨 Customization

### Styling
The application uses a modern CSS framework with:
- CSS Grid and Flexbox for layouts
- CSS Custom Properties for theming
- Mobile-first responsive design
- Smooth animations and transitions

### Adding New Features
1. **Backend**: Add routes in the `routes/` directory
2. **Frontend**: Create new HTML files in `public/`
3. **Database**: Add new models in the `models/` directory

## 🔒 Security Features

- **Password Hashing**: All passwords are hashed using bcrypt
- **Session Management**: Secure session handling with express-session
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Proper output encoding

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
1. Set `NODE_ENV=production` in your environment
2. Configure your production database
3. Set up a reverse proxy (nginx recommended)
4. Use a process manager like PM2

```bash
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues:

1. Check the console for error messages
2. Verify your database connection
3. Ensure all environment variables are set correctly
4. Check that all dependencies are installed

## 🎯 Future Enhancements

- Payment gateway integration
- Email notifications
- Advanced search with filters
- Wishlist functionality
- Social media integration
- Multi-language support
- Advanced analytics dashboard
- Mobile app development

---

**Happy Shopping! 🛍️** 