// State Management
let currentPage = 'home';
let currentCategory = 'Todos';
let currentSort = 'popular';
let isAuthMode = true; // true = login, false = register
let currentUser = null;
let cart = [];
let orders = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    initializeApp();
    renderFeaturedProducts();
    renderCategories();
    updateCartCount();
    updateUserMenu();
});

function initializeApp() {
    // Event listeners
    document.getElementById('menuBtn').addEventListener('click', openSidebar);
    document.getElementById('closeSidebar').addEventListener('click', closeSidebar);
    document.getElementById('overlay').addEventListener('click', closeSidebar);
}

// Navigation
function navigateTo(page) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => p.classList.remove('active'));
    
    const targetPage = document.getElementById(page);
    if (targetPage) {
        targetPage.classList.add('active');
        currentPage = page;
        closeSidebar();
        
        // Render page content
        if (page === 'produtos') {
            renderProducts();
        } else if (page === 'ofertas') {
            renderOffers();
        } else if (page === 'pesquisa') {
            document.getElementById('searchResults').innerHTML = '';
        } else if (page === 'historico') {
            renderHistory();
        }
    }
}

// Sidebar
function openSidebar() {
    document.getElementById('sidebar').classList.add('active');
    document.getElementById('overlay').classList.add('active');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('active');
    document.getElementById('overlay').classList.remove('active');
}

// Products Rendering
function renderFeaturedProducts() {
    const featured = products.filter(p => p.isOffer).slice(0, 8);
    const container = document.getElementById('featuredProducts');
    container.innerHTML = featured.map(product => createProductCard(product)).join('');
}

function renderProducts() {
    let filtered = currentCategory === 'Todos' 
        ? products 
        : products.filter(p => p.category === currentCategory);
    
    // Apply sorting
    filtered = sortProductsArray(filtered, currentSort);
    
    const container = document.getElementById('productsGrid');
    container.innerHTML = filtered.map(product => createProductCard(product)).join('');
    document.getElementById('productCount').textContent = `${filtered.length} produtos disponíveis`;
}

function renderOffers() {
    const offers = products.filter(p => p.isOffer).sort((a, b) => (b.discount || 0) - (a.discount || 0));
    const container = document.getElementById('offersGrid');
    container.innerHTML = offers.map(product => createProductCard(product)).join('');
    document.getElementById('offersCount').textContent = `${offers.length} produtos com desconto`;
}

function renderCategories() {
    const container = document.getElementById('categoriesList');
    container.innerHTML = categories.map(cat => `
        <button class="category-filter ${cat === 'Todos' ? 'active' : ''}" 
                onclick="filterByCategory('${cat}')">
            ${cat}
        </button>
    `).join('');
}

function createProductCard(product) {
    const stars = Array(5).fill(0).map((_, i) => 
        i < Math.floor(product.rating) 
            ? '<span class="star">★</span>' 
            : '<span class="star empty">★</span>'
    ).join('');
    
    return `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
                ${product.discount ? `<span class="product-badge">-${product.discount}%</span>` : ''}
            </div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-rating">
                    <div class="stars">${stars}</div>
                    <span>(${product.reviews})</span>
                </div>
                <div class="product-price">
                    <span class="price-current">R$ ${product.price.toFixed(2)}</span>
                    ${product.originalPrice ? `<span class="price-original">R$ ${product.originalPrice.toFixed(2)}</span>` : ''}
                </div>
                <div class="product-description">${product.description}</div>
                <button class="btn btn-add" onclick="addToCart('${product.id}')">
                    <i class="fas fa-shopping-cart"></i>
                    Adicionar
                </button>
            </div>
        </div>
    `;
}

// Filtering & Sorting
function filterByCategory(category) {
    currentCategory = category;
    
    // Update active button
    document.querySelectorAll('.category-filter').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    if (currentPage === 'produtos') {
        renderProducts();
    } else {
        navigateTo('produtos');
    }
}

function sortProducts(value) {
    currentSort = value;
    renderProducts();
}

function sortProductsArray(arr, sortType) {
    const sorted = [...arr];
    
    if (sortType === 'price-low') {
        return sorted.sort((a, b) => a.price - b.price);
    } else if (sortType === 'price-high') {
        return sorted.sort((a, b) => b.price - a.price);
    } else if (sortType === 'rating') {
        return sorted.sort((a, b) => b.rating - a.rating);
    }
    
    return sorted;
}

// Search
function searchProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        p.category.toLowerCase().includes(searchTerm)
    );
    
    const container = document.getElementById('searchResults');
    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <i class="fas fa-search"></i>
                <h2>Nenhum produto encontrado</h2>
                <p>Tente buscar por outro termo</p>
            </div>
        `;
    } else {
        container.innerHTML = filtered.map(product => createProductCard(product)).join('');
    }
}

// Cart Management
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        });
    }
    
    updateCartCount();
    saveToLocalStorage();
    
    // Show feedback
    const btn = event.target;
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Adicionado!';
    btn.classList.add('added');
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.classList.remove('added');
    }, 2000);
}

function openCart() {
    renderCartModal();
    document.getElementById('cartModal').classList.add('active');
}

function closeCart() {
    document.getElementById('cartModal').classList.remove('active');
}

function renderCartModal() {
    const container = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-cart"></i>
                <p>Seu carrinho está vazio</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
            <div class="cart-item-price">R$ ${(item.price * item.quantity).toFixed(2)}</div>
            <button class="remove-btn" onclick="removeFromCart('${item.id}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    updateCartTotal();
}

function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            renderCartModal();
            saveToLocalStorage();
        }
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    renderCartModal();
    updateCartCount();
    saveToLocalStorage();
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function updateCartTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('cartTotal').textContent = `R$ ${total.toFixed(2)}`;
}

function checkout() {
    if (!currentUser) {
        closeCart();
        openAuth();
        return;
    }
    
    if (cart.length === 0) {
        alert('Seu carrinho está vazio');
        return;
    }
    
    const order = {
        id: Date.now().toString(),
        userId: currentUser.id,
        items: [...cart],
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    orders.push(order);
    cart = [];
    updateCartCount();
    closeCart();
    saveToLocalStorage();
    
    alert('Compra realizada com sucesso! Verifique seu histórico de pedidos.');
    navigateTo('historico');
}

// Authentication
function openAuth() {
    isAuthMode = true;
    document.getElementById('authTitle').textContent = 'Login';
    document.getElementById('registerFields').style.display = 'none';
    document.getElementById('authToggleText').textContent = 'Não tem conta?';
    document.getElementById('authForm').reset();
    document.getElementById('authError').classList.remove('show');
    document.getElementById('authModal').classList.add('active');
}

function closeAuth() {
    document.getElementById('authModal').classList.remove('active');
}

function toggleAuthMode() {
    isAuthMode = !isAuthMode;
    
    if (isAuthMode) {
        document.getElementById('authTitle').textContent = 'Login';
        document.getElementById('registerFields').style.display = 'none';
        document.getElementById('authToggleText').textContent = 'Não tem conta?';
    } else {
        document.getElementById('authTitle').textContent = 'Cadastro';
        document.getElementById('registerFields').style.display = 'block';
        document.getElementById('authToggleText').textContent = 'Já tem conta?';
    }
    
    document.getElementById('authForm').reset();
    document.getElementById('authError').classList.remove('show');
}

function handleAuth(e) {
    e.preventDefault();
    
    const email = document.getElementById('emailInput').value;
    const password = document.getElementById('passwordInput').value;
    const errorDiv = document.getElementById('authError');
    
    if (isAuthMode) {
        // Login
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            currentUser = { id: user.id, name: user.name, email: user.email };
            saveToLocalStorage();
            updateUserMenu();
            closeAuth();
        } else {
            errorDiv.textContent = 'Email ou senha incorretos';
            errorDiv.classList.add('show');
        }
    } else {
        // Register
        const name = document.getElementById('nameInput').value;
        const phone = document.getElementById('phoneInput').value;
        const address = document.getElementById('addressInput').value;
        
        if (!name || !phone || !address) {
            errorDiv.textContent = 'Preencha todos os campos';
            errorDiv.classList.add('show');
            return;
        }
        
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        if (users.some(u => u.email === email)) {
            errorDiv.textContent = 'Este email já está cadastrado';
            errorDiv.classList.add('show');
            return;
        }
        
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password,
            phone,
            address,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        currentUser = { id: newUser.id, name: newUser.name, email: newUser.email };
        saveToLocalStorage();
        updateUserMenu();
        closeAuth();
    }
}

function updateUserMenu() {
    const userMenu = document.getElementById('userMenu');
    
    if (currentUser) {
        userMenu.innerHTML = `
            <div class="user-info">
                <i class="fas fa-user"></i>
                <span>${currentUser.name}</span>
            </div>
            <button class="logout-btn" onclick="logout()" title="Sair">
                <i class="fas fa-sign-out-alt"></i>
            </button>
        `;
    } else {
        userMenu.innerHTML = '<button class="login-btn" onclick="openAuth()">Login</button>';
    }
}

function logout() {
    currentUser = null;
    saveToLocalStorage();
    updateUserMenu();
    navigateTo('home');
}

// History
function renderHistory() {
    const container = document.getElementById('historyContent');
    
    if (!currentUser) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-bag"></i>
                <h2>Faça login para ver seu histórico</h2>
                <p>Você precisa estar logado para visualizar suas compras</p>
                <button class="btn btn-primary" onclick="openAuth()">Fazer Login</button>
            </div>
        `;
        return;
    }
    
    document.getElementById('userGreeting').textContent = `Bem-vindo, ${currentUser.name}!`;
    
    const userOrders = orders.filter(o => o.userId === currentUser.id);
    
    if (userOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box"></i>
                <h2>Nenhuma compra realizada</h2>
                <p>Comece a comprar agora!</p>
                <button class="btn btn-primary" onclick="navigateTo('produtos')">Explorar Produtos</button>
            </div>
        `;
        return;
    }
    
    const statusLabels = {
        pending: 'Pendente',
        processing: 'Processando',
        shipped: 'Enviado',
        delivered: 'Entregue'
    };
    
    container.innerHTML = userOrders.map(order => `
        <div class="order-item">
            <div class="order-header">
                <div>
                    <div class="order-id">Pedido #${order.id}</div>
                    <div class="order-date">${new Date(order.createdAt).toLocaleDateString('pt-BR')}</div>
                </div>
                <span class="order-status status-${order.status}">${statusLabels[order.status]}</span>
            </div>
            <div class="order-items">
                <h4>Itens do Pedido:</h4>
                ${order.items.map(item => `
                    <div class="order-item-detail">
                        <span>${item.name} (x${item.quantity})</span>
                        <span>R$ ${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-total">
                <span>Total:</span>
                <span>R$ ${order.total.toFixed(2)}</span>
            </div>
        </div>
    `).join('');
}

// Local Storage
function saveToLocalStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
    localStorage.setItem('orders', JSON.stringify(orders));
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
        localStorage.removeItem('currentUser');
    }
}

function loadFromLocalStorage() {
    cart = JSON.parse(localStorage.getItem('cart') || '[]');
    orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
    }
}
