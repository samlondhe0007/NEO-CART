/* ==========================================================================
   AURA E-COMMERCE - AUTH & UI STATE MODULE
   ========================================================================== */

class AuthManager {
    static currentUser = null;

    static init() {
        this.checkAuthStatus();
        this.bindEvents();
    }

    static async checkAuthStatus() {
        const token = ApiClient.getAuthToken();
        if (!token) {
            this.updateAuthUI(null);
            return;
        }

        try {
            const res = await ApiClient.getCurrentUser();
            this.currentUser = res.data;
            this.updateAuthUI(this.currentUser);
        } catch (err) {
            ApiClient.setAuthToken(null);
            this.updateAuthUI(null);
        }
    }

    static updateAuthUI(user) {
        const userBtn = document.getElementById('user-btn');
        const adminBtn = document.getElementById('admin-btn');
        const myOrdersBtn = document.getElementById('my-orders-btn');

        if (user) {
            if (userBtn) userBtn.innerHTML = `<i class="fas fa-user-check"></i> <span style="font-size:0.85rem;">${user.name.split(' ')[0]}</span>`;
            if (user.role === 'ROLE_ADMIN') {
                if (adminBtn) adminBtn.style.display = 'inline-flex';
                if (myOrdersBtn) myOrdersBtn.style.display = 'none';
            } else {
                if (adminBtn) adminBtn.style.display = 'none';
                if (myOrdersBtn) myOrdersBtn.style.display = 'inline-flex';
            }
        } else {
            if (userBtn) userBtn.innerHTML = `<i class="fas fa-user"></i>`;
            if (adminBtn) adminBtn.style.display = 'none';
            if (myOrdersBtn) myOrdersBtn.style.display = 'none';
        }
    }

    static bindEvents() {
        const userBtn = document.getElementById('user-btn');
        if (userBtn) {
            userBtn.addEventListener('click', () => {
                if (this.currentUser) {
                    this.showProfileModal();
                } else {
                    this.showAuthModal('login');
                }
            });
        }
    }

    static showAuthModal(type = 'login') {
        const modal = document.getElementById('auth-modal');
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        
        if (!modal) return;
        
        modal.classList.add('active');
        if (type === 'login') {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        } else {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        }
    }

    static hideAuthModal() {
        const modal = document.getElementById('auth-modal');
        if (modal) modal.classList.remove('active');
    }

    static showProfileModal() {
        if (!this.currentUser) return;
        const profileModal = document.getElementById('profile-modal');
        if (!profileModal) return;

        document.getElementById('profile-name').textContent = this.currentUser.name;
        document.getElementById('profile-email').textContent = this.currentUser.email;
        document.getElementById('profile-role').textContent = this.currentUser.role.replace('ROLE_', '');

        profileModal.classList.add('active');
    }

    static logout() {
        ApiClient.setAuthToken(null);
        this.currentUser = null;
        this.updateAuthUI(null);
        showToast('Logged out successfully', 'success');
        const profileModal = document.getElementById('profile-modal');
        if (profileModal) profileModal.classList.remove('active');
        if (window.CartManager) window.CartManager.loadCart();
    }
}

// Global Toast System
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

document.addEventListener('DOMContentLoaded', () => AuthManager.init());
