// Global variables
let currentUser = null;
let cartItems = [];
let cartTotal = 0;

// API base URL
const API_BASE = '/api';

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    updateCartCount();
    setupEventListeners();
});

// Check authentication status
async function checkAuthStatus() {
    try {
        const response = await fetch(`${API_BASE}/auth/check`);
        const data = await response.json();
        
        if (response.ok && data.authenticated) {
            currentUser = data.user;
            updateAuthUI();
        } else {
            currentUser = null;
            updateAuthUI();
        }
    } catch (error) {
        console.error('Auth check failed:', error);
        currentUser = null;
        updateAuthUI();
    }
}

// Update authentication UI
function updateAuthUI() {
    const authLinks = document.querySelectorAll('.auth-links');
    const userLinks = document.querySelectorAll('.user-links');
    const adminLinks = document.querySelectorAll('.admin-links');
    const navLinks = document.querySelectorAll('.nav-links');
    const cart= document.querySelector('.cart-icon');
    
    if (currentUser) {
        authLinks.forEach(link => link.style.display = 'none');
        userLinks.forEach(link => link.style.display = 'inline');
        navLinks.forEach(link => link.style.display = 'inline');
        
        if (currentUser.isAdmin) {
            userLinks.forEach(link => link.style.display = 'none');
            cart.style.display = 'none';
            adminLinks.forEach(link => link.style.display = 'inline');
        } else {
            adminLinks.forEach(link => link.style.display = 'none');
        }
        
        // Update user name in nav
        const userNameElements = document.querySelectorAll('.user-name');
        userNameElements.forEach(element => {
            element.textContent = currentUser.name;
        });
    } else {
        authLinks.forEach(link => link.style.display = 'inline');
        userLinks.forEach(link => link.style.display = 'none');
        adminLinks.forEach(link => link.style.display = 'none');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Search form
    const searchForm = document.getElementById('search-form');
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearch);
    }
    
    // Filter form
    const filterForm = document.getElementById('filter-form');
    if (filterForm) {
        filterForm.addEventListener('submit', handleFilter);
    }
}

// Authentication functions
async function login(email, password) {
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            updateAuthUI();
            showAlert('Login successful!', 'success');
            return true;
        } else {
            showAlert(data.error || 'Login failed', 'error');
            return false;
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert('Login failed. Please try again.', 'error');
        return false;
    }
}

async function signup(userData) {
    try {
        const response = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            updateAuthUI();
            showAlert('Account created successfully!', 'success');
            return true;
        } else {
            showAlert(data.error || 'Signup failed', 'error');
            return false;
        }
    } catch (error) {
        console.error('Signup error:', error);
        showAlert('Signup failed. Please try again.', 'error');
        return false;
    }
}

async function logout() {
    try {
        const response = await fetch(`${API_BASE}/auth/logout`, {
            method: 'POST'
        });
        
        if (response.ok) {
            currentUser = null;
            cartItems = [];
            cartTotal = 0;
            updateAuthUI();
            updateCartCount();
            showAlert('Logged out successfully', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        }
    } catch (error) {
        console.error('Logout error:', error);
        showAlert('Logout failed', 'error');
    }
}

// Cart functions
async function loadCart() {
    await checkAuthStatus();

    if (!currentUser) {
        cartItems = [];
        cartTotal = 0;
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/cart`);
        const data = await response.json();

        if (response.ok) {
            cartItems = data.cartItems;
            cartTotal = data.total;
            updateCartCount();
        }
    } catch (error) {
        console.error('Load cart error:', error);
    }
}

async function addToCart(productId, quantity = 1) {
    if (!currentUser) {
        showAlert('Please login to add items to cart', 'error');
        return false;
    }

    if (currentUser.isAdmin) {
        showAlert('Admins cannot add items to cart', 'error');
        return false;
    }
    
    try {
        const response = await fetch(`${API_BASE}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId, quantity })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            cartItems = data.cartItems;
            cartTotal = data.total;
            updateCartCount();
            showAlert('Item added to cart!', 'success');
            return true;
        } else {
            showAlert(data.error || 'Failed to add item to cart', 'error');
            return false;
        }
    } catch (error) {
        console.error('Add to cart error:', error);
        showAlert('Failed to add item to cart', 'error');
        return false;
    }
}

async function updateCartItem(productId, quantity) {
    try {
        const response = await fetch(`${API_BASE}/cart/update/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quantity })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            cartItems = data.cartItems;
            cartTotal = data.total;
            updateCartCount();
            return true;
        }
    } catch (error) {
        console.error('Update cart error:', error);
    }
    return false;
}

async function removeFromCart(productId) {
    try {
        const response = await fetch(`${API_BASE}/cart/remove/${productId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            cartItems = data.cartItems;
            cartTotal = data.total;
            updateCartCount();
            showAlert('Item removed from cart', 'success');
            return true;
        }
    } catch (error) {
        console.error('Remove from cart error:', error);
    }
    return false;
}

function updateCartCount() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const count = cartItems.reduce((total, item) => total + item.quantity, 0);
    
    cartCountElements.forEach(element => {
        element.textContent = count;
        element.style.display = count > 0 ? 'flex' : 'none';
    });
}

// Product functions
async function loadProducts(options = {}) {
    try {
        const params = new URLSearchParams(options);
        const response = await fetch(`${API_BASE}/products?${params}`);
        const data = await response.json();
        
        if (response.ok) {
            return data.products;
        }
    } catch (error) {
        console.error('Load products error:', error);
    }
    return [];
}

async function loadProductDetails(productId) {
    try {
        const response = await fetch(`${API_BASE}/products/${productId}`);
        const data = await response.json();
        
        if (response.ok) {
            return data.product;
        }
    } catch (error) {
        console.error('Load product details error:', error);
    }
    return null;
}

async function loadFeaturedProducts() {
    try {
        const response = await fetch(`${API_BASE}/products/featured`);
        const data = await response.json();
        
        if (response.ok) {
            return data.products;
        }
    } catch (error) {
        console.error('Load featured products error:', error);
    }
    return [];
}

// Search and filter functions
function handleSearch(event) {
    event.preventDefault();
    const searchInput = document.getElementById('search-input');
    const query = searchInput.value.trim();
    
    if (query) {
        window.location.href = `/products?search=${encodeURIComponent(query)}`;
    }
}

function handleFilter(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const params = new URLSearchParams();
    
    for (const [key, value] of formData.entries()) {
        if (value) {
            params.append(key, value);
        }
    }
    
    window.location.href = `/products?${params.toString()}`;
}

// Order functions
async function createOrder() {
    if (!currentUser) {
        showAlert('Please login to place an order', 'error');
        return false;
    }
    
    if (cartItems.length === 0) {
        showAlert('Your cart is empty', 'error');
        return false;
    }
    
    try {
        const response = await fetch(`${API_BASE}/orders/create`, {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            cartItems = [];
            cartTotal = 0;
            updateCartCount();
            showAlert('Order placed successfully!', 'success');
            
            // Redirect to orders page
            setTimeout(() => {
                window.location.href = '/orders';
            }, 1500);
            
            return true;
        } else {
            showAlert(data.error || 'Failed to place order', 'error');
            return false;
        }
    } catch (error) {
        console.error('Create order error:', error);
        showAlert('Failed to place order', 'error');
        return false;
    }
}

async function loadUserOrders() {
    await checkAuthStatus();
    if (!currentUser) return [];
    
    try {
        const response = await fetch(`${API_BASE}/orders/my-orders`);
        const data = await response.json();
        
        if (response.ok) {
            return data.orders;
        }
    } catch (error) {
        console.error('Load user orders error:', error);
    }
    return [];
}

// Review functions
async function loadProductReviews(productId) {
    try {
        const response = await fetch(`${API_BASE}/reviews/product/${productId}`);
        const data = await response.json();
        
        if (response.ok) {
            return data.reviews;
        }
    } catch (error) {
        console.error('Load reviews error:', error);
    }
    return [];
}

async function addReview(productId, rating, comment) {
    if (!currentUser) {
        showAlert('Please login to add a review', 'error');
        return false;
    }
    
    try {
        const response = await fetch(`${API_BASE}/reviews`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId, rating, comment })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showAlert('Review added successfully!', 'success');
            return true;
        } else {
            showAlert(data.error || 'Failed to add review', 'error');
            return false;
        }
    } catch (error) {
        console.error('Add review error:', error);
        showAlert('Failed to add review', 'error');
        return false;
    }
}

// Utility functions
function showAlert(message, type = 'info') {
    const alertContainer = document.getElementById('alert-container');
    if (!alertContainer) return;
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    alertContainer.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

function formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(price);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function showLoading() {
    const loadingElement = document.createElement('div');
    loadingElement.className = 'loading';
    loadingElement.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(loadingElement);
}

function hideLoading() {
    const loadingElement = document.querySelector('.loading');
    if (loadingElement) {
        loadingElement.remove();
    }
}

// Export functions for use in other scripts
window.app = {
    login,
    signup,
    logout,
    addToCart,
    updateCartItem,
    updateCartCount,
    removeFromCart,
    loadCart,
    loadProducts,
    loadProductDetails,
    loadFeaturedProducts,
    createOrder,
    loadUserOrders,
    loadProductReviews,
    addReview,
    showAlert,
    formatPrice,
    formatDate,
    showLoading,
    hideLoading,
    currentUser: () => currentUser,
    cartItems: () => cartItems,
    cartTotal: () => cartTotal
}; 