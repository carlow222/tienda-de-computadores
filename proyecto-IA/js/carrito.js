// JavaScript para el carrito de compras
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

document.addEventListener('DOMContentLoaded', function() {
    initializeCartPage();
});

function initializeCartPage() {
    setupEventListeners();
    displayCartItems();
    displayRecommendedProducts();
    updateCartCount();
    updateFavoritesCount();
    updateCartSummary();
}

function setupEventListeners() {
    // Menu toggle para móviles
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Cerrar modales al hacer clic fuera
    window.addEventListener('click', function(event) {
        const favModal = document.getElementById('favorites-modal');
        const cartModal = document.getElementById('cart-modal');
        
        if (event.target === favModal) {
            closeFavorites();
        }
        if (event.target === cartModal) {
            closeCart();
        }
    });
}

// Funciones del carrito
function addToCart(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: productId,
            quantity: quantity,
            addedAt: new Date().toISOString()
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartSummary();
    
    // Mostrar notificación
    showNotification(`${product.name} agregado al carrito`);
    
    // Si estamos en la página del carrito, actualizar la vista
    if (window.location.pathname.includes('carrito.html')) {
        displayCartItems();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartSummary();
    displayCartItems();
    
    showNotification('Producto eliminado del carrito');
}

function updateCartQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        updateCartSummary();
        displayCartItems();
    }
}

function clearCart() {
    if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        updateCartSummary();
        displayCartItems();
        showNotification('Carrito vaciado');
    }
}

function displayCartItems() {
    const cartItemsList = document.getElementById('cart-items-list');
    const emptyCart = document.getElementById('empty-cart');
    
    if (!cartItemsList || !emptyCart) return;
    
    if (cart.length === 0) {
        cartItemsList.style.display = 'none';
        emptyCart.style.display = 'block';
        return;
    }
    
    cartItemsList.style.display = 'block';
    emptyCart.style.display = 'none';
    
    cartItemsList.innerHTML = cart.map(item => {
        const product = getProductById(item.id);
        if (!product) return '';
        
        const price = getDiscountedPrice(product);
        const total = price * item.quantity;
        
        return `
            <div class="cart-item">
                <div class="item-image">
                    <img src="${product.image}" alt="${product.name}">
                    ${product.isOffer ? `<div class="offer-badge">-${product.discount}%</div>` : ''}
                </div>
                <div class="item-details">
                    <h3 class="item-name">${product.name}</h3>
                    <p class="item-brand">${product.brand}</p>
                    <div class="item-specs">
                        <span>CPU: ${product.specs.cpu}</span>
                        <span>RAM: ${product.specs.ram}</span>
                        <span>Almacenamiento: ${product.specs.storage}</span>
                    </div>
                </div>
                <div class="item-quantity">
                    <label>Cantidad:</label>
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" value="${item.quantity}" min="1" max="10" 
                               onchange="updateCartQuantity(${item.id}, parseInt(this.value))">
                        <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
                <div class="item-price">
                    <div class="unit-price">${formatPrice(price)} c/u</div>
                    <div class="total-price">${formatPrice(total)}</div>
                </div>
                <div class="item-actions">
                    <button class="btn-icon" onclick="toggleFavorite(${item.id})" title="Agregar a favoritos">
                        <i class="fas fa-heart ${favorites.includes(item.id) ? 'active' : ''}"></i>
                    </button>
                    <button class="btn-icon remove-btn" onclick="removeFromCart(${item.id})" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function updateCartSummary() {
    const subtotalElement = document.getElementById('cart-subtotal');
    const shippingElement = document.getElementById('cart-shipping');
    const taxesElement = document.getElementById('cart-taxes');
    const totalElement = document.getElementById('cart-total');
    
    if (!subtotalElement) return;
    
    let subtotal = 0;
    cart.forEach(item => {
        const product = getProductById(item.id);
        if (product) {
            subtotal += getDiscountedPrice(product) * item.quantity;
        }
    });
    
    const shipping = subtotal >= 500 ? 0 : 50; // Envío gratis en compras > $500
    const taxes = subtotal * 0.15; // 15% de impuestos
    const total = subtotal + shipping + taxes;
    
    subtotalElement.textContent = formatPrice(subtotal);
    shippingElement.textContent = shipping === 0 ? 'Gratis' : formatPrice(shipping);
    taxesElement.textContent = formatPrice(taxes);
    totalElement.textContent = formatPrice(total);
    
    // Actualizar estado del botón de checkout
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0;
    }
}

function updateCartCount() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const countElements = document.querySelectorAll('.cart-count');
    countElements.forEach(element => {
        element.textContent = cartCount;
    });
}

function displayRecommendedProducts() {
    const recommendedGrid = document.getElementById('recommended-grid');
    if (!recommendedGrid) return;
    
    // Obtener productos recomendados (productos en oferta que no están en el carrito)
    const cartProductIds = cart.map(item => item.id);
    const recommended = products
        .filter(product => !cartProductIds.includes(product.id) && product.isOffer)
        .slice(0, 4);
    
    recommendedGrid.innerHTML = recommended.map(product => createRecommendedCard(product)).join('');
}

function createRecommendedCard(product) {
    const discountedPrice = getDiscountedPrice(product);
    const isFavorite = favorites.includes(product.id);
    
    return `
        <div class="recommended-card">
            <div class="card-image">
                <img src="${product.image}" alt="${product.name}">
                <div class="offer-badge">-${product.discount}%</div>
            </div>
            <div class="card-content">
                <div class="card-brand">${product.brand}</div>
                <h4 class="card-name">${product.name}</h4>
                <div class="card-price">
                    <span class="original-price">${formatPrice(product.price)}</span>
                    <span class="current-price">${formatPrice(discountedPrice)}</span>
                </div>
                <div class="card-actions">
                    <button class="btn btn-primary btn-small" onclick="addToCart(${product.id})">
                        <i class="fas fa-cart-plus"></i>
                        Agregar
                    </button>
                    <button class="btn-icon" onclick="toggleFavorite(${product.id})">
                        <i class="fas fa-heart ${isFavorite ? 'active' : ''}"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Funciones de promociones
function applyPromoCode() {
    const promoInput = document.getElementById('promo-input');
    const promoCode = promoInput.value.trim().toUpperCase();
    
    const promoCodes = {
        'TECH10': { discount: 0.10, description: '10% de descuento' },
        'WELCOME15': { discount: 0.15, description: '15% de descuento' },
        'STUDENT20': { discount: 0.20, description: '20% descuento estudiantes' }
    };
    
    if (promoCodes[promoCode]) {
        const promo = promoCodes[promoCode];
        showNotification(`Código aplicado: ${promo.description}`);
        // Aquí se aplicaría el descuento en el cálculo real
        promoInput.value = '';
    } else {
        showNotification('Código de descuento inválido', 'error');
    }
}

// Proceso de checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Tu carrito está vacío', 'error');
        return;
    }
    
    // Simular proceso de checkout
    const total = document.getElementById('cart-total').textContent;
    
    if (confirm(`¿Proceder al pago por ${total}?\n\nEsta es una demostración. No se procesará ningún pago real.`)) {
        // Simular éxito del pago
        setTimeout(() => {
            alert('¡Compra realizada con éxito!\n\nGracias por tu compra en TechZone. Recibirás un email de confirmación pronto.');
            
            // Limpiar carrito después de la compra
            cart = [];
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            updateCartSummary();
            displayCartItems();
            displayRecommendedProducts();
        }, 1000);
    }
}

// Funciones de favoritos
function toggleFavorite(productId) {
    const index = favorites.indexOf(productId);
    
    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push(productId);
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesCount();
    
    // Actualizar UI
    const favoriteButtons = document.querySelectorAll(`button[onclick="toggleFavorite(${productId})"] i`);
    favoriteButtons.forEach(icon => {
        icon.classList.toggle('active');
    });
    
    // Si estamos mostrando el carrito, actualizar la vista
    if (window.location.pathname.includes('carrito.html')) {
        displayCartItems();
        displayRecommendedProducts();
    }
}

function updateFavoritesCount() {
    const countElements = document.querySelectorAll('.favorites-count');
    countElements.forEach(element => {
        element.textContent = favorites.length;
    });
}

function toggleFavorites() {
    const modal = document.getElementById('favorites-modal');
    if (modal) {
        modal.style.display = 'block';
        displayFavorites();
    }
}

function closeFavorites() {
    const modal = document.getElementById('favorites-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function displayFavorites() {
    const favoritesList = document.getElementById('favorites-list');
    if (!favoritesList) return;
    
    if (favorites.length === 0) {
        favoritesList.innerHTML = `
            <div class="text-center" style="padding: 2rem;">
                <i class="fas fa-heart" style="font-size: 3rem; color: var(--text-secondary); margin-bottom: 1rem;"></i>
                <p>No tienes productos favoritos aún.</p>
                <button class="btn btn-primary" onclick="closeFavorites()">
                    Explorar Productos
                </button>
            </div>
        `;
        return;
    }
    
    const favoriteProducts = favorites.map(id => getProductById(id)).filter(Boolean);
    favoritesList.innerHTML = `
        <div class="favorites-grid">
            ${favoriteProducts.map(product => createRecommendedCard(product)).join('')}
        </div>
    `;
}

// Funciones del modal del carrito
function toggleCart() {
    const modal = document.getElementById('cart-modal');
    if (modal) {
        modal.style.display = 'block';
        displayCartModal();
    }
}

function closeCart() {
    const modal = document.getElementById('cart-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function displayCartModal() {
    const cartModalList = document.getElementById('cart-modal-list');
    if (!cartModalList) return;
    
    if (cart.length === 0) {
        cartModalList.innerHTML = `
            <div class="text-center" style="padding: 2rem;">
                <i class="fas fa-shopping-cart" style="font-size: 3rem; color: var(--text-secondary); margin-bottom: 1rem;"></i>
                <p>Tu carrito está vacío.</p>
                <button class="btn btn-primary" onclick="closeCart()">
                    Ir de Compras
                </button>
            </div>
        `;
        return;
    }
    
    let total = 0;
    const cartItems = cart.map(item => {
        const product = getProductById(item.id);
        if (!product) return '';
        
        const price = getDiscountedPrice(product);
        const itemTotal = price * item.quantity;
        total += itemTotal;
        
        return `
            <div class="cart-modal-item">
                <img src="${product.image}" alt="${product.name}">
                <div class="item-info">
                    <h4>${product.name}</h4>
                    <p>Cantidad: ${item.quantity}</p>
                    <p class="price">${formatPrice(itemTotal)}</p>
                </div>
            </div>
        `;
    }).join('');
    
    cartModalList.innerHTML = `
        ${cartItems}
        <div class="cart-modal-footer">
            <div class="modal-total">Total: ${formatPrice(total)}</div>
            <div class="modal-actions">
                <a href="carrito.html" class="btn btn-primary">Ver Carrito Completo</a>
                <button class="btn btn-secondary" onclick="closeCart()">Cerrar</button>
            </div>
        </div>
    `;
}

// Función de notificaciones
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Exportar funciones para uso global
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateCartQuantity = updateCartQuantity;
window.clearCart = clearCart;
window.applyPromoCode = applyPromoCode;
window.proceedToCheckout = proceedToCheckout;
window.toggleFavorite = toggleFavorite;
window.toggleFavorites = toggleFavorites;
window.closeFavorites = closeFavorites;
window.toggleCart = toggleCart;
window.closeCart = closeCart;