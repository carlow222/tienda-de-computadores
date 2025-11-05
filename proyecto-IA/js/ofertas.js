// JavaScript para la página de ofertas
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let offerProducts = [];

document.addEventListener('DOMContentLoaded', function() {
    initializeOffersPage();
});

function initializeOffersPage() {
    offerProducts = getOfferProducts();
    setupEventListeners();
    displayFlashDeals();
    displayAllOffers();
    updateCartCount();
    updateFavoritesCount();
    startCountdown();
    setupAnimations();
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

    // Filtros
    const categoryFilter = document.getElementById('category-filter');
    const discountFilter = document.getElementById('discount-filter');
    const sortOffers = document.getElementById('sort-offers');
    
    if (categoryFilter) categoryFilter.addEventListener('change', applyOfferFilters);
    if (discountFilter) discountFilter.addEventListener('change', applyOfferFilters);
    if (sortOffers) sortOffers.addEventListener('change', applyOfferFilters);

    // Cerrar modales al hacer clic fuera
    window.addEventListener('click', function(event) {
        const favModal = document.getElementById('favorites-modal');
        const cartModal = document.getElementById('cart-modal');
        
        if (event.target === favModal) closeFavorites();
        if (event.target === cartModal) closeCart();
    });
}

function setupAnimations() {
    // Animaciones de entrada
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.offer-category-card, .benefit-card').forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

function startCountdown() {
    // Countdown para ofertas flash
    function updateCountdown() {
        const now = new Date().getTime();
        const endTime = now + (2 * 60 * 60 * 1000) + (45 * 60 * 1000) + (30 * 1000); // 2:45:30
        
        const distance = endTime - now;
        
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        const flashCountdown = document.querySelector('.flash-countdown');
        if (flashCountdown) {
            flashCountdown.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        
        // Countdown principal
        const daysElement = document.getElementById('days');
        const hoursElement = document.getElementById('hours');
        const minutesElement = document.getElementById('minutes');
        const secondsElement = document.getElementById('seconds');
        
        if (daysElement) {
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            daysElement.textContent = days.toString().padStart(2, '0');
            hoursElement.textContent = hours.toString().padStart(2, '0');
            minutesElement.textContent = minutes.toString().padStart(2, '0');
            secondsElement.textContent = seconds.toString().padStart(2, '0');
        }
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

function displayFlashDeals() {
    const flashDealsGrid = document.getElementById('flash-deals-grid');
    if (!flashDealsGrid) return;
    
    // Seleccionar 2 productos con mayor descuento para ofertas flash
    const flashDeals = offerProducts
        .sort((a, b) => b.discount - a.discount)
        .slice(0, 2);
    
    flashDealsGrid.innerHTML = flashDeals.map(product => createFlashDealCard(product)).join('');
}

function createFlashDealCard(product) {
    const discountedPrice = getDiscountedPrice(product);
    const savings = product.price - discountedPrice;
    const isFavorite = favorites.includes(product.id);
    
    return `
        <div class="flash-deal-card">
            <div class="flash-badge">
                <i class="fas fa-bolt"></i>
                FLASH
            </div>
            <div class="deal-image">
                <img src="${product.image}" alt="${product.name}">
                <div class="discount-badge">${product.discount}% OFF</div>
            </div>
            <div class="deal-content">
                <div class="deal-brand">${product.brand}</div>
                <h3 class="deal-name">${product.name}</h3>
                <div class="deal-prices">
                    <span class="original-price">${formatPrice(product.price)}</span>
                    <span class="flash-price">${formatPrice(discountedPrice)}</span>
                </div>
                <div class="savings">Ahorras: ${formatPrice(savings)}</div>
                <div class="deal-actions">
                    <button class="btn btn-primary" onclick="addToCart(${product.id})">
                        <i class="fas fa-cart-plus"></i>
                        Agregar al Carrito
                    </button>
                    <button class="btn-icon" onclick="toggleFavorite(${product.id})">
                        <i class="fas fa-heart ${isFavorite ? 'active' : ''}"></i>
                    </button>
                </div>
                <div class="stock-indicator">
                    <div class="stock-bar">
                        <div class="stock-fill" style="width: ${Math.random() * 40 + 20}%"></div>
                    </div>
                    <span class="stock-text">¡Pocas unidades disponibles!</span>
                </div>
            </div>
        </div>
    `;
}

function displayAllOffers() {
    const offersGrid = document.getElementById('offers-grid');
    if (!offersGrid) return;
    
    offersGrid.innerHTML = offerProducts.map(product => createOfferCard(product)).join('');
}

function createOfferCard(product) {
    const discountedPrice = getDiscountedPrice(product);
    const savings = product.price - discountedPrice;
    const isFavorite = favorites.includes(product.id);
    
    return `
        <div class="offer-card">
            <div class="offer-image">
                <img src="${product.image}" alt="${product.name}">
                <div class="discount-badge">${product.discount}% OFF</div>
                <button class="favorite-btn ${isFavorite ? 'active' : ''}" onclick="toggleFavorite(${product.id})">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
            <div class="offer-content">
                <div class="offer-brand">${product.brand}</div>
                <h3 class="offer-name">${product.name}</h3>
                <div class="offer-specs">
                    <span>CPU: ${product.specs.cpu}</span>
                    <span>RAM: ${product.specs.ram}</span>
                    <span>Almacenamiento: ${product.specs.storage}</span>
                </div>
                <div class="offer-prices">
                    <span class="original-price">${formatPrice(product.price)}</span>
                    <span class="current-price">${formatPrice(discountedPrice)}</span>
                </div>
                <div class="savings-badge">Ahorras ${formatPrice(savings)}</div>
                <div class="offer-actions">
                    <button class="btn btn-primary" onclick="addToCart(${product.id})">
                        <i class="fas fa-cart-plus"></i>
                        Agregar al Carrito
                    </button>
                    <button class="btn btn-secondary" onclick="viewProduct(${product.id})">
                        <i class="fas fa-eye"></i>
                        Ver Detalles
                    </button>
                </div>
            </div>
        </div>
    `;
}

function filterOffersByCategory(category) {
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        categoryFilter.value = category;
        applyOfferFilters();
    }
    
    // Scroll a la sección de ofertas
    document.querySelector('.all-offers').scrollIntoView({ behavior: 'smooth' });
}

function applyOfferFilters() {
    let filtered = [...offerProducts];
    
    // Filtro por categoría
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter && categoryFilter.value) {
        filtered = filtered.filter(product => product.category === categoryFilter.value);
    }
    
    // Filtro por descuento
    const discountFilter = document.getElementById('discount-filter');
    if (discountFilter && discountFilter.value) {
        const [min, max] = discountFilter.value.split('-').map(d => d.replace('+', ''));
        const minDiscount = parseInt(min);
        const maxDiscount = max ? parseInt(max) : Infinity;
        
        filtered = filtered.filter(product => 
            product.discount >= minDiscount && product.discount <= maxDiscount
        );
    }
    
    // Ordenamiento
    const sortOffers = document.getElementById('sort-offers');
    if (sortOffers && sortOffers.value) {
        filtered = sortOfferProducts(filtered, sortOffers.value);
    }
    
    displayFilteredOffers(filtered);
}

function sortOfferProducts(products, sortType) {
    const sorted = [...products];
    
    switch (sortType) {
        case 'discount-desc':
            return sorted.sort((a, b) => b.discount - a.discount);
        case 'discount-asc':
            return sorted.sort((a, b) => a.discount - b.discount);
        case 'price-asc':
            return sorted.sort((a, b) => getDiscountedPrice(a) - getDiscountedPrice(b));
        case 'price-desc':
            return sorted.sort((a, b) => getDiscountedPrice(b) - getDiscountedPrice(a));
        default:
            return sorted;
    }
}

function displayFilteredOffers(offers) {
    const offersGrid = document.getElementById('offers-grid');
    if (!offersGrid) return;
    
    if (offers.length === 0) {
        offersGrid.innerHTML = `
            <div class="no-offers">
                <i class="fas fa-search"></i>
                <h3>No se encontraron ofertas</h3>
                <p>Intenta ajustar los filtros para encontrar más ofertas</p>
            </div>
        `;
        return;
    }
    
    offersGrid.innerHTML = offers.map(product => createOfferCard(product)).join('');
}

// Suscripción al newsletter
function subscribeNewsletter(event) {
    event.preventDefault();
    const email = event.target.querySelector('input[type="email"]').value;
    
    // Simular suscripción
    showNotification(`¡Gracias! Te has suscrito con ${email}. Recibirás las mejores ofertas.`);
    event.target.reset();
}

// Funciones del carrito (importadas del carrito.js)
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
    showNotification(`${product.name} agregado al carrito`);
}

function updateCartCount() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const countElements = document.querySelectorAll('.cart-count');
    countElements.forEach(element => {
        element.textContent = cartCount;
    });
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
    const favoriteButtons = document.querySelectorAll(`button[onclick="toggleFavorite(${productId})"] i, .favorite-btn[onclick="toggleFavorite(${productId})"] i`);
    favoriteButtons.forEach(icon => {
        icon.classList.toggle('active');
    });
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
            ${favoriteProducts.map(product => createOfferCard(product)).join('')}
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

// Ver detalles del producto
function viewProduct(productId) {
    const product = getProductById(productId);
    if (!product) return;
    
    // Crear modal de detalles
    const modal = document.createElement('div');
    modal.className = 'product-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${product.name}</h3>
                <span class="close" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</span>
            </div>
            <div class="modal-body">
                <div class="product-modal-content">
                    <div class="modal-image">
                        <img src="${product.image}" alt="${product.name}">
                        <div class="offer-badge">-${product.discount}%</div>
                    </div>
                    <div class="modal-info">
                        <div class="product-brand">${product.brand}</div>
                        <p class="product-description">${product.description}</p>
                        <div class="modal-price">
                            <span class="original-price">${formatPrice(product.price)}</span>
                            <span class="current-price">${formatPrice(getDiscountedPrice(product))}</span>
                        </div>
                        <div class="modal-actions">
                            <button class="btn btn-primary" onclick="addToCart(${product.id}); this.parentElement.parentElement.parentElement.parentElement.remove()">
                                <i class="fas fa-cart-plus"></i>
                                Agregar al Carrito
                            </button>
                            <button class="btn btn-secondary" onclick="toggleFavorite(${product.id})">
                                <i class="fas fa-heart"></i>
                                Favoritos
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Cerrar modal al hacer clic fuera
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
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
window.filterOffersByCategory = filterOffersByCategory;
window.subscribeNewsletter = subscribeNewsletter;
window.addToCart = addToCart;
window.toggleFavorite = toggleFavorite;
window.toggleFavorites = toggleFavorites;
window.closeFavorites = closeFavorites;
window.toggleCart = toggleCart;
window.closeCart = closeCart;
window.viewProduct = viewProduct;