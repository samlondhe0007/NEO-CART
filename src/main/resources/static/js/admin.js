/* ==========================================================================
   AURA E-COMMERCE - ADMIN DASHBOARD LOGIC
   ========================================================================== */

class AdminApp {
    static products = [];
    static orders = [];
    static categories = [];

    static async init() {
        // Verify Admin Auth
        const token = ApiClient.getAuthToken();
        if (!token) {
            alert('Access Denied: Please log in as an Admin to access the management portal.');
            window.location.href = '/index.html?error=unauthorized';
            return;
        }

        try {
            const userRes = await ApiClient.getCurrentUser();
            if (userRes.data.role !== 'ROLE_ADMIN') {
                alert('Access Denied: Account (' + userRes.data.email + ') does not have Admin privileges.');
                window.location.href = '/index.html?error=access_denied';
                return;
            }
            // Verified Admin - Reveal Admin Dashboard UI
            document.body.style.display = 'block';
            const adminNameElem = document.getElementById('admin-name');
            if (adminNameElem) adminNameElem.textContent = userRes.data.name;
        } catch (e) {
            alert('Session expired or unauthorized access.');
            ApiClient.setAuthToken(null);
            window.location.href = '/index.html?error=session_expired';
            return;
        }

        await this.loadAllData();
        this.bindEvents();
    }

    static async loadAllData() {
        try {
            const [pRes, oRes, cRes] = await Promise.all([
                ApiClient.getProducts(),
                ApiClient.getAllOrdersAdmin(),
                ApiClient.getCategories()
            ]);

            this.products = pRes.data;
            this.orders = oRes.data;
            this.categories = cRes.data;

            this.renderStats();
            this.renderProductsTable();
            this.renderOrdersTable();
            this.populateCategoryDropdown();
        } catch (err) {
            showToast('Failed to load admin dashboard data', 'error');
        }
    }

    static renderStats() {
        const totalSales = this.orders.reduce((acc, o) => acc + (o.status !== 'CANCELLED' ? o.totalAmount : 0), 0);
        document.getElementById('stat-sales').textContent = `$${totalSales.toFixed(2)}`;
        document.getElementById('stat-orders').textContent = this.orders.length;
        document.getElementById('stat-products').textContent = this.products.length;
    }

    static renderProductsTable() {
        const tbody = document.getElementById('products-tbody');
        if (!tbody) return;

        tbody.innerHTML = this.products.map(p => `
            <tr>
                <td><img src="${p.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'}" style="width: 40px; height: 40px; border-radius: 6px; object-fit: cover;" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80';"></td>
                <td><strong>${p.name}</strong></td>
                <td>${p.categoryName || '-'}</td>
                <td>$${p.price.toFixed(2)}</td>
                <td>${p.stockQuantity}</td>
                <td>
                    <button class="btn btn-outline" style="padding: 4px 10px; font-size: 0.8rem;" onclick="AdminApp.editProduct(${p.id})"><i class="fas fa-edit"></i> Edit</button>
                    <button class="btn btn-outline" style="padding: 4px 10px; font-size: 0.8rem; color: var(--danger); border-color: rgba(239,68,68,0.3);" onclick="AdminApp.deleteProduct(${p.id})"><i class="fas fa-trash"></i> Delete</button>
                </td>
            </tr>
        `).join('');
    }

    static renderOrdersTable() {
        const tbody = document.getElementById('orders-tbody');
        if (!tbody) return;

        tbody.innerHTML = this.orders.map(o => `
            <tr>
                <td>#${o.id}</td>
                <td>${o.userName}<br><small style="color: var(--text-muted);">${o.userEmail}</small></td>
                <td>$${o.totalAmount.toFixed(2)}</td>
                <td><span class="status-badge status-${o.status}">${o.status}</span></td>
                <td>
                    <select style="padding: 4px 8px; font-size: 0.82rem; background: var(--bg-card); color: white; border: 1px solid var(--border-glass); border-radius: 6px;" onchange="AdminApp.changeOrderStatus(${o.id}, this.value)">
                        <option value="PENDING" ${o.status === 'PENDING' ? 'selected' : ''}>PENDING</option>
                        <option value="PROCESSING" ${o.status === 'PROCESSING' ? 'selected' : ''}>PROCESSING</option>
                        <option value="SHIPPED" ${o.status === 'SHIPPED' ? 'selected' : ''}>SHIPPED</option>
                        <option value="DELIVERED" ${o.status === 'DELIVERED' ? 'selected' : ''}>DELIVERED</option>
                        <option value="CANCELLED" ${o.status === 'CANCELLED' ? 'selected' : ''}>CANCELLED</option>
                    </select>
                </td>
            </tr>
        `).join('');
    }

    static populateCategoryDropdown() {
        const select = document.getElementById('prod-category');
        if (!select) return;
        select.innerHTML = this.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }

    static openProductModal(product = null) {
        const modal = document.getElementById('product-modal');
        const title = document.getElementById('product-modal-title');
        
        this.populateCategoryDropdown();

        if (product) {
            title.textContent = 'Edit Product';
            document.getElementById('prod-id').value = product.id;
            document.getElementById('prod-name').value = product.name;
            document.getElementById('prod-price').value = product.price;
            document.getElementById('prod-stock').value = product.stockQuantity;
            if (product.categoryId) {
                document.getElementById('prod-category').value = product.categoryId;
            }
            document.getElementById('prod-image').value = product.imageUrl || '';
            document.getElementById('prod-desc').value = product.description || '';
        } else {
            title.textContent = 'Add New Product';
            document.getElementById('product-form').reset();
            document.getElementById('prod-id').value = '';
        }

        modal.classList.add('active');
    }

    static closeProductModal() {
        document.getElementById('product-modal').classList.remove('active');
    }

    static editProduct(id) {
        const product = this.products.find(p => p.id === id);
        if (product) this.openProductModal(product);
    }

    static async deleteProduct(id) {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            await ApiClient.deleteProduct(id);
            showToast('Product deleted successfully', 'success');
            this.loadAllData();
        } catch (err) {
            showToast('Failed to delete product', 'error');
        }
    }

    static async changeOrderStatus(orderId, newStatus) {
        try {
            await ApiClient.updateOrderStatusAdmin(orderId, newStatus);
            showToast(`Order #${orderId} status updated to ${newStatus}`, 'success');
            this.loadAllData();
        } catch (err) {
            showToast('Failed to update status', 'error');
        }
    }

    static bindEvents() {
        const productForm = document.getElementById('product-form');
        if (productForm) {
            productForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = document.getElementById('prod-id').value;
                
                const name = document.getElementById('prod-name').value.trim();
                const price = parseFloat(document.getElementById('prod-price').value);
                const stockQuantity = parseInt(document.getElementById('prod-stock').value);
                let categoryId = parseInt(document.getElementById('prod-category').value);
                let imageUrl = document.getElementById('prod-image').value.trim();
                const description = document.getElementById('prod-desc').value.trim();

                if (!imageUrl) {
                    imageUrl = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80';
                }

                if (!categoryId || isNaN(categoryId)) {
                    if (this.categories && this.categories.length > 0) {
                        categoryId = this.categories[0].id;
                    } else {
                        showToast('No category available. Please create a category first.', 'error');
                        return;
                    }
                }

                const dto = {
                    name,
                    price,
                    stockQuantity,
                    categoryId,
                    imageUrl,
                    description
                };

                try {
                    if (id) {
                        await ApiClient.updateProduct(id, dto);
                        showToast('Product updated successfully!', 'success');
                    } else {
                        await ApiClient.createProduct(dto);
                        showToast('Product created successfully!', 'success');
                    }
                    this.closeProductModal();
                    this.loadAllData();
                } catch (err) {
                    showToast(err.message || 'Error saving product', 'error');
                }
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => AdminApp.init());
