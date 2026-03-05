const API_BASE = '/api';

// GLOBAL STATE
let state = {
    user: null,
    cart: JSON.parse(sessionStorage.getItem('cart')) || [],
    menu: [],
    orders: [],
    activeCategory: 'all'
};

// --- AUTH LOGIC ---
const auth = {
    async login(email, password, role) {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        
        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('userName', data.name);
        sessionStorage.setItem('userRole', data.role);
        return data;
    },
    
    logout() {
        sessionStorage.clear();
        window.location.href = 'index.html';
    },

    getHeaders() {
        return {
            'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
            'Content-Type': 'application/json'
        };
    }
};

// --- UI UTILS ---
const ui = {
    showModal(id) {
        document.getElementById(id).classList.add('modal-active');
    },
    hideModal(id) {
        document.getElementById(id).classList.remove('modal-active');
    },
    renderCartCount() {
        const count = state.cart.reduce((acc, item) => acc + item.quantity, 0);
        const badges = document.querySelectorAll('.cart-badge');
        badges.forEach(b => b.innerText = count);
    }
};

// --- CART LOGIC ---
const cart = {
    add(item) {
        const existing = state.cart.find(i => i.id === item.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            state.cart.push({ ...item, quantity: 1 });
        }
        sessionStorage.setItem('cart', JSON.stringify(state.cart));
        ui.renderCartCount();
        if (window.showToast) showToast(`${item.name} ready for orbit!`, 'success');
    },
    remove(id) {
        state.cart = state.cart.filter(i => i.id !== id);
        sessionStorage.setItem('cart', JSON.stringify(state.cart));
        ui.renderCartCount();
    },
    clear() {
        state.cart = [];
        sessionStorage.removeItem('cart');
        ui.renderCartCount();
    }
};

// --- DATA FETCHING ---
const data = {
    async fetchMenu() {
        const res = await fetch(`${API_BASE}/menu`);
        state.menu = await res.json();
        return state.menu;
    },
    async fetchOrders() {
        const res = await fetch(`${API_BASE}/orders/my`, { headers: auth.getHeaders() });
        state.orders = await res.json();
        return state.orders;
    }
};

window.Antigravity = { auth, ui, cart, data, state };
