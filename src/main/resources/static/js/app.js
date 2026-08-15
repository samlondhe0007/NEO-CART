/* ==========================================================================
   AURA E-COMMERCE - STOREFRONT APPLICATION LOGIC
   ========================================================================== */

class App {
    static activeCategoryId = null;
    static products = [];
    static categories = [];

    static async init() {
        await this.loadCategories();
        await this.loadProducts();
        CartManager.init();
        this.bindEvents();
    }

    static async loadCategories() {
        try {
            const res = await ApiClient.getCategories();
            this.categories = res.data;
            this.renderCategories();
        } catch (err) {
            console.error('Failed to load categories', err);
        }
    }

    static renderCategories() {
        const container = document.getElementById('categories-container');
        if (!container) return;

        let html = `<div class="category-chip ${this.activeCategoryId === null ? 'active' : ''}" onclick="App.filterCategory(null)">All Products</div>`;
        this.categories.forEach(cat => {
            html += `<div class="category-chip ${this.activeCategoryId === cat.id ? 'active' : ''}" onclick="App.filterCategory(${cat.id})">${cat.name}</div>`;
        });

        container.innerHTML = html;
    }

    static async loadProducts(categoryId = null) {
        try {
            const container = document.getElementById('products-grid');
            if (container) container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px;"><i class="fas fa-spinner fa-spin fa-2x" style="color: var(--primary);"></i></div>`;

            let res;
            if (categoryId) {
                res = await ApiClient.getProductsByCategory(categoryId);
            } else {
                res = await ApiClient.getProducts();
            }

            this.products = res.data;
            this.renderProducts();
        } catch (err) {
            showToast('Failed to load products', 'error');
        }
    }

    static renderProducts() {
        const container = document.getElementById('products-grid');
        if (!container) return;

        if (this.products.length === 0) {
            container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">No products found in this category.</div>`;
            return;
        }

        container.innerHTML = this.products.map(p => `
            <div class="product-card">
                <div class="product-image-wrap">
                    <span class="product-cat-tag">${p.categoryName || 'Catalog'}</span>
                    <img src="${p.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80';">
                </div>
                <div class="product-info">
                    <h3 class="product-title">${p.name}</h3>
                    <p class="product-desc">${p.description}</p>
                    <div class="product-footer">
                        <span class="product-price">$${p.price.toFixed(2)}</span>
                        <button class="btn btn-primary" onclick="CartManager.addItem(${p.id})">
                            <i class="fas fa-cart-plus"></i> Add
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    static filterCategory(catId) {
        this.activeCategoryId = catId;
        this.renderCategories();
        this.loadProducts(catId);
    }

    static async searchProducts(query) {
        if (!query.trim()) {
            this.loadProducts(this.activeCategoryId);
            return;
        }
        try {
            const res = await ApiClient.searchProducts(query);
            this.products = res.data;
            this.renderProducts();
        } catch (err) {
            showToast('Search failed', 'error');
        }
    }

    static bindEvents() {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            let timeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => this.searchProducts(e.target.value), 350);
            });
        }
    }
}

// Cart Manager
class CartManager {
    static cart = { items: [], totalAmount: 0 };

    static init() {
        this.bindEvents();
        this.loadCart();
    }

    static async loadCart() {
        if (!ApiClient.getAuthToken()) {
            this.cart = { items: [], totalAmount: 0 };
            this.renderCart();
            return;
        }

        try {
            const res = await ApiClient.getCart();
            this.cart = res.data;
            this.renderCart();
        } catch (err) {
            console.error('Failed to load cart', err);
        }
    }

    static renderCart() {
        const cartCount = document.getElementById('cart-count');
        const cartItemsContainer = document.getElementById('cart-items');
        const cartTotal = document.getElementById('cart-total');

        const totalItemsCount = this.cart.items.reduce((acc, item) => acc + item.quantity, 0);

        if (cartCount) cartCount.textContent = totalItemsCount;
        if (cartTotal) cartTotal.textContent = `$${(this.cart.totalAmount || 0).toFixed(2)}`;

        if (cartItemsContainer) {
            if (this.cart.items.length === 0) {
                cartItemsContainer.innerHTML = `
                    <div style="text-align: center; padding: 40px; color: var(--text-muted);">
                        <i class="fas fa-shopping-basket fa-3x" style="margin-bottom: 12px; opacity: 0.5;"></i>
                        <p>Your cart is empty.</p>
                    </div>
                `;
                return;
            }

            cartItemsContainer.innerHTML = this.cart.items.map(item => `
                <div class="cart-item">
                    <img src="${item.product.imageUrl}" alt="${item.product.name}">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.product.name}</div>
                        <div class="cart-item-price">$${item.product.price.toFixed(2)}</div>
                        <div class="quantity-controls">
                            <button onclick="CartManager.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="CartManager.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                            <button style="margin-left: auto; color: var(--danger); background: none; border: none;" onclick="CartManager.removeItem(${item.id})">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    static async addItem(productId) {
        if (!ApiClient.getAuthToken()) {
            showToast('Please login to add items to cart', 'error');
            AuthManager.showAuthModal('login');
            return;
        }

        try {
            const res = await ApiClient.addToCart(productId, 1);
            this.cart = res.data;
            this.renderCart();
            showToast('Added to cart!', 'success');
        } catch (err) {
            showToast(err.message || 'Failed to add item', 'error');
        }
    }

    static async updateQuantity(itemId, quantity) {
        try {
            const res = await ApiClient.updateCartItem(itemId, quantity);
            this.cart = res.data;
            this.renderCart();
        } catch (err) {
            showToast(err.message || 'Failed to update item', 'error');
        }
    }

    static async removeItem(itemId) {
        try {
            const res = await ApiClient.removeCartItem(itemId);
            this.cart = res.data;
            this.renderCart();
            showToast('Item removed', 'success');
        } catch (err) {
            showToast('Failed to remove item', 'error');
        }
    }

    static toggleDrawer(open) {
        const overlay = document.getElementById('drawer-overlay');
        const drawer = document.getElementById('cart-drawer');

        if (open) {
            overlay.classList.add('active');
            drawer.classList.add('active');
        } else {
            overlay.classList.remove('active');
            drawer.classList.remove('active');
        }
    }

    static bindEvents() {
        const cartBtn = document.getElementById('cart-btn');
        const closeCartBtn = document.getElementById('close-cart');
        const overlay = document.getElementById('drawer-overlay');

        if (cartBtn) cartBtn.addEventListener('click', () => this.toggleDrawer(true));
        if (closeCartBtn) closeCartBtn.addEventListener('click', () => this.toggleDrawer(false));
        if (overlay) overlay.addEventListener('click', () => this.toggleDrawer(false));
    }
}

document.addEventListener('DOMContentLoaded', () => App.init());
