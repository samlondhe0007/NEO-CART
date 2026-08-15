/* ==========================================================================
   AURA E-COMMERCE - API CLIENT MODULE
   ========================================================================== */

const API_BASE_URL = '/api';

class ApiClient {
    static getAuthToken() {
        return localStorage.getItem('token');
    }

    static setAuthToken(token) {
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }

    static async request(endpoint, method = 'GET', data = null, requiresAuth = false) {
        const headers = {
            'Content-Type': 'application/json'
        };

        const token = this.getAuthToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            method,
            headers
        };

        if (data) {
            config.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            const json = await response.json();

            if (!response.ok) {
                let errMsg = json.message || 'An API error occurred';
                if (json.data && typeof json.data === 'object') {
                    const details = Object.entries(json.data).map(([field, msg]) => `${field}: ${msg}`).join(', ');
                    if (details) errMsg = `Validation Error - ${details}`;
                }
                throw new Error(errMsg);
            }

            return json;
        } catch (err) {
            console.error(`[API Error] ${method} ${endpoint}:`, err);
            throw err;
        }
    }

    // --- Auth Endpoints ---
    static login(email, password) {
        return this.request('/auth/login', 'POST', { email, password });
    }

    static register(name, email, password) {
        return this.request('/auth/register', 'POST', { name, email, password });
    }

    static getCurrentUser() {
        return this.request('/auth/me', 'GET', null, true);
    }

    // --- Products & Categories ---
    static getProducts() {
        return this.request('/products', 'GET');
    }

    static getProductById(id) {
        return this.request(`/products/${id}`, 'GET');
    }

    static getProductsByCategory(categoryId) {
        return this.request(`/products/category/${categoryId}`, 'GET');
    }

    static searchProducts(query) {
        return this.request(`/products/search?query=${encodeURIComponent(query)}`, 'GET');
    }

    static getCategories() {
        return this.request('/categories', 'GET');
    }

    // --- Cart Endpoints ---
    static getCart() {
        return this.request('/cart', 'GET', null, true);
    }

    static addToCart(productId, quantity = 1) {
        return this.request('/cart/add', 'POST', { productId, quantity }, true);
    }

    static updateCartItem(itemId, quantity) {
        return this.request(`/cart/update/${itemId}?quantity=${quantity}`, 'PUT', null, true);
    }

    static removeCartItem(itemId) {
        return this.request(`/cart/remove/${itemId}`, 'DELETE', null, true);
    }

    static clearCart() {
        return this.request('/cart/clear', 'DELETE', null, true);
    }

    // --- Orders Endpoints ---
    static checkout(shippingAddress, paymentMethod) {
        return this.request('/orders/checkout', 'POST', { shippingAddress, paymentMethod }, true);
    }

    static getMyOrders() {
        return this.request('/orders/my-orders', 'GET', null, true);
    }

    // --- Admin Endpoints ---
    static createProduct(productData) {
        return this.request('/admin/products', 'POST', productData, true);
    }

    static updateProduct(id, productData) {
        return this.request(`/admin/products/${id}`, 'PUT', productData, true);
    }

    static deleteProduct(id) {
        return this.request(`/admin/products/${id}`, 'DELETE', null, true);
    }

    static getAllOrdersAdmin() {
        return this.request('/admin/orders', 'GET', null, true);
    }

    static updateOrderStatusAdmin(orderId, status) {
        return this.request(`/admin/orders/${orderId}/status`, 'PUT', { status }, true);
    }
}
