// JavaScript para páginas de categorías específicas
let currentCategory = 'all';
let currentView = 'grid';
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let categoryProducts = [];

function initializeCategoryPage(category) {
    currentCategory = category;
    categoryProducts = getProductsByCategory(category);
    
    setupEventListeners();
    displayProducts(categoryProducts);
    updateFavoritesCount();
    updateProductsCount();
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
    const priceFilter = document.getElementById('price-filter');
    const brandFilter = document.getElementById('brand-filter');
    const sortFilter = document.getElementById('sort-filter');
    
    if (priceFilter) priceFilter.addEventListener('change', applyFilters);
    if (brandFilter) brandFilter.addEventListener('change', applyFilters);
    if (sortFilter) sortFilter.addEventListener('change', applyFilters);

    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('favorites-modal');
        if (event.target === modal) {
            closeFavorites();
        }
    });
}

function setupAnimations() {
    // Animaciones de entrada para las tarjetas
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
            }
        });
    }, {
        threshold: 0.1
    });

    // Observar elementos animables
    document.querySelectorAll('.feature-card, .guide-card').forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });

    // Animación de contadores
    animateCounters();
}

function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = parseInt(counter.textContent);
        let current = 0;
        const increment = target / 50;
        
        const updateCounter = () => {
            if (current < target) {
                current += increment;
                counter.textContent = Math.ceil(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };
        
        // Iniciar animación cuando el elemento sea visible
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    updateCounter();
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(counter);
    });
}

// Aplicar filtros
function applyFilters() {
    let filtered = [...categoryProducts];
    
    // Filtro por precio
    const priceFilter = document.getElementById('price-filter');
    if (priceFilter && priceFilter.value) {
        filtered = filterProductsByPrice(filtered, priceFilter.value);
    }
    
    // Filtro por marca
    const brandFilter = document.getElementById('brand-filter');
    if (brandFilter && brandFilter.value) {
        filtered = filterProductsByBrand(filtered, brandFilter.value);
    }
    
    // Ordenamiento
    const sortFilter = document.getElementById('sort-filter');
    if (sortFilter && sortFilter.value) {
        filtered = sortProducts(filtered, sortFilter.value);
    }
    
    displayProducts(filtered);
    updateProductsCount(filtered.length);
    updateClearFiltersButton();
}

// Ordenar productos
function sortProducts(products, sortType) {
    const sorted = [...products];
    
    switch (sortType) {
        case 'price-asc':
            return sorted.sort((a, b) => getDiscountedPrice(a) - getDiscountedPrice(b));
        case 'price-desc':
            return sorted.sort((a, b) => getDiscountedPrice(b) - getDiscountedPrice(a));
        case 'name-asc':
            return sorted.sort((a, b) => a.name.localeCompare(b.name));
        case 'name-desc':
            return sorted.sort((a, b) => b.name.localeCompare(a.name));
        default:
            return sorted;
    }
}

// Mostrar productos
function displayProducts(productsToShow) {
    const productsGrid = document.getElementById('products-grid');
    const noProducts = document.getElementById('no-products');
    
    if (!productsGrid) return;
    
    if (productsToShow.length === 0) {
        productsGrid.style.display = 'none';
        noProducts.style.display = 'block';
        return;
    }
    
    productsGrid.style.display = 'grid';
    noProducts.style.display = 'none';
    
    productsGrid.className = currentView === 'grid' ? 'products-grid' : 'products-list';
    productsGrid.innerHTML = productsToShow.map(product => 
        currentView === 'grid' ? createProductCard(product) : createProductListItem(product)
    ).join('');
}

// Crear tarjeta de producto
function createProductCard(product) {
    const discountedPrice = getDiscountedPrice(product);
    const isFavorite = favorites.includes(product.id);
    
    return `
        <div class="product-card fade-in">
            <button class="favorite-btn ${isFavorite ? 'active' : ''}" 
                    onclick="toggleFavorite(${product.id})">
                <i class="fas fa-heart"></i>
            </button>
            ${product.isOffer ? `<div class="offer-badge">-${product.discount}%</div>` : ''}
            <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
            <div class="product-info">
                <div class="product-brand">${product.brand}</div>
                <h3 class="product-name">${product.name}</h3>
                <div class="product-specs">
                    <div class="spec-item">
                        <span class="spec-label">CPU:</span>
                        <span class="spec-value">${product.specs.cpu}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">RAM:</span>
                        <span class="spec-value">${product.specs.ram}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">Almacenamiento:</span>
                        <span class="spec-value">${product.specs.storage}</span>
                    </div>
                </div>
                <div class="product-price">
                    ${product.isOffer ? 
                        `<span class="original-price">${formatPrice(product.price)}</span>` : 
                        ''
                    }
                    <span class="current-price">${formatPrice(discountedPrice)}</span>
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-small" onclick="viewProduct(${product.id})">
                        <i class="fas fa-eye"></i>
                        Ver Detalles
                    </button>
                    <button class="btn btn-secondary btn-small" onclick="showBuyOptions(${product.id})">
                        <i class="fas fa-shopping-cart"></i>
                        Comprar
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Crear elemento de lista de producto
function createProductListItem(product) {
    const discountedPrice = getDiscountedPrice(product);
    const isFavorite = favorites.includes(product.id);
    
    return `
        <div class="product-list-item fade-in">
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
                ${product.isOffer ? `<div class="offer-badge">-${product.discount}%</div>` : ''}
            </div>
            <div class="product-details">
                <div class="product-header">
                    <div class="product-brand">${product.brand}</div>
                    <button class="favorite-btn ${isFavorite ? 'active' : ''}" 
                            onclick="toggleFavorite(${product.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-specs-list">
                    <span class="spec-tag">CPU: ${product.specs.cpu}</span>
                    <span class="spec-tag">RAM: ${product.specs.ram}</span>
                    <span class="spec-tag">Almacenamiento: ${product.specs.storage}</span>
                    <span class="spec-tag">Pantalla: ${product.specs.display}</span>
                </div>
            </div>
            <div class="product-actions-container">
                <div class="product-price">
                    ${product.isOffer ? 
                        `<span class="original-price">${formatPrice(product.price)}</span>` : 
                        ''
                    }
                    <span class="current-price">${formatPrice(discountedPrice)}</span>
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary" onclick="viewProduct(${product.id})">
                        <i class="fas fa-eye"></i>
                        Ver Detalles
                    </button>
                    <button class="btn btn-secondary" onclick="showBuyOptions(${product.id})">
                        <i class="fas fa-shopping-cart"></i>
                        Comprar
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Cambiar vista
function changeView(view) {
    currentView = view;
    
    // Actualizar botones activos
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Volver a mostrar productos con la nueva vista
    const currentProducts = getCurrentDisplayedProducts();
    displayProducts(currentProducts);
}

// Obtener productos actualmente mostrados
function getCurrentDisplayedProducts() {
    let filtered = [...categoryProducts];
    
    const priceFilter = document.getElementById('price-filter');
    if (priceFilter && priceFilter.value) {
        filtered = filterProductsByPrice(filtered, priceFilter.value);
    }
    
    const brandFilter = document.getElementById('brand-filter');
    if (brandFilter && brandFilter.value) {
        filtered = filterProductsByBrand(filtered, brandFilter.value);
    }
    
    const sortFilter = document.getElementById('sort-filter');
    if (sortFilter && sortFilter.value) {
        filtered = sortProducts(filtered, sortFilter.value);
    }
    
    return filtered;
}

// Limpiar todos los filtros
function clearAllFilters() {
    // Resetear filtros
    document.getElementById('price-filter').value = '';
    document.getElementById('brand-filter').value = '';
    document.getElementById('sort-filter').value = '';
    
    // Mostrar todos los productos de la categoría
    displayProducts(categoryProducts);
    updateProductsCount(categoryProducts.length);
    updateClearFiltersButton();
}

// Actualizar contador de productos
function updateProductsCount(count = null) {
    const countElement = document.getElementById('products-count');
    if (!countElement) return;
    
    const total = count !== null ? count : categoryProducts.length;
    const categoryName = getCategoryName(currentCategory);
    
    if (total === categoryProducts.length) {
        countElement.textContent = `Mostrando todas las ${categoryName.toLowerCase()} (${total})`;
    } else {
        countElement.textContent = `Mostrando ${total} de ${categoryProducts.length} ${categoryName.toLowerCase()}`;
    }
}

// Obtener nombre de categoría
function getCategoryName(category) {
    const names = {
        'laptops': 'Laptops',
        'all-in-one': 'Todo en Uno',
        'desktop': 'PCs de Escritorio'
    };
    return names[category] || 'Productos';
}

// Actualizar botón de limpiar filtros
function updateClearFiltersButton() {
    const clearBtn = document.querySelector('.clear-filters-btn');
    if (!clearBtn) return;
    
    const hasFilters = 
        document.getElementById('price-filter').value ||
        document.getElementById('brand-filter').value ||
        document.getElementById('sort-filter').value;
    
    clearBtn.style.display = hasFilters ? 'inline-flex' : 'none';
}

// Funciones de favoritos (reutilizadas)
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
    const favoriteBtn = document.querySelector(`button[onclick="toggleFavorite(${productId})"]`);
    if (favoriteBtn) {
        favoriteBtn.classList.toggle('active');
    }
}

function updateFavoritesCount() {
    const countElement = document.querySelector('.favorites-count');
    if (countElement) {
        countElement.textContent = favorites.length;
    }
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
            ${favoriteProducts.map(product => createProductCard(product)).join('')}
        </div>
    `;
}

// Ver detalles del producto (reutilizada del productos.js)
function viewProduct(productId) {
    const product = getProductById(productId);
    if (!product) return;
    
    // Crear modal de detalles (mismo código que en productos.js)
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
                        ${product.isOffer ? `<div class="offer-badge">-${product.discount}%</div>` : ''}
                    </div>
                    <div class="modal-info">
                        <div class="product-brand">${product.brand}</div>
                        <p class="product-description">${product.description}</p>
                        <h4>Especificaciones Técnicas:</h4>
                        <div class="specs-grid">
                            <div class="spec-item">
                                <i class="fas fa-microchip"></i>
                                <div>
                                    <strong>Procesador</strong>
                                    <span>${product.specs.cpu}</span>
                                </div>
                            </div>
                            <div class="spec-item">
                                <i class="fas fa-memory"></i>
                                <div>
                                    <strong>Memoria RAM</strong>
                                    <span>${product.specs.ram}</span>
                                </div>
                            </div>
                            <div class="spec-item">
                                <i class="fas fa-hdd"></i>
                                <div>
                                    <strong>Almacenamiento</strong>
                                    <span>${product.specs.storage}</span>
                                </div>
                            </div>
                            <div class="spec-item">
                                <i class="fas fa-tv"></i>
                                <div>
                                    <strong>Pantalla</strong>
                                    <span>${product.specs.display}</span>
                                </div>
                            </div>
                            <div class="spec-item">
                                <i class="fas fa-paint-brush"></i>
                                <div>
                                    <strong>Gráficos</strong>
                                    <span>${product.specs.graphics}</span>
                                </div>
                            </div>
                        </div>
                        <div class="modal-price">
                            ${product.isOffer ? 
                                `<span class="original-price">${formatPrice(product.price)}</span>` : 
                                ''
                            }
                            <span class="current-price">${formatPrice(getDiscountedPrice(product))}</span>
                        </div>
                        <div class="modal-actions">
                            <button class="btn btn-primary" onclick="toggleFavorite(${product.id}); this.innerHTML = favorites.includes(${product.id}) ? '<i class=\\'fas fa-heart\\'></i> En Favoritos' : '<i class=\\'far fa-heart\\'></i> Agregar a Favoritos'">
                                <i class="${favorites.includes(product.id) ? 'fas' : 'far'} fa-heart"></i>
                                ${favorites.includes(product.id) ? 'En Favoritos' : 'Agregar a Favoritos'}
                            </button>
                            <button class="btn btn-secondary" onclick="addToCompare(${product.id})">
                                <i class="fas fa-balance-scale"></i>
                                Comparar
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

// Agregar a comparación
function addToCompare(productId) {
    let compareList = JSON.parse(localStorage.getItem('compareList')) || [];
    
    if (compareList.includes(productId)) {
        alert('Este producto ya está en la lista de comparación');
        return;
    }
    
    if (compareList.length >= 3) {
        alert('Solo puedes comparar hasta 3 productos a la vez');
        return;
    }
    
    compareList.push(productId);
    localStorage.setItem('compareList', JSON.stringify(compareList));
    
    // Mostrar notificación
    showNotification(`Producto agregado a comparación (${compareList.length}/3)`);
}

// Mostrar notificación
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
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

// Funciones de compra (importadas de productos.js)
function showBuyOptions(productId) {
    const product = getProductById(productId);
    if (!product) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal buy-options-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Opciones de Compra</h3>
                <span class="close" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</span>
            </div>
            <div class="modal-body">
                <div class="buy-options-content">
                    <div class="product-summary">
                        <img src="${product.image}" alt="${product.name}" class="summary-image">
                        <div class="summary-info">
                            <h4>${product.name}</h4>
                            <p class="summary-brand">${product.brand}</p>
                            <div class="summary-price">
                                ${product.isOffer ? 
                                    `<span class="original-price">${formatPrice(product.price)}</span>` : 
                                    ''
                                }
                                <span class="current-price">${formatPrice(getDiscountedPrice(product))}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="quantity-selector">
                        <label for="buy-quantity">Cantidad:</label>
                        <div class="quantity-controls">
                            <button class="qty-btn" onclick="updateBuyQuantity(-1)">
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" id="buy-quantity" value="1" min="1" max="10" onchange="validateBuyQuantity()">
                            <button class="qty-btn" onclick="updateBuyQuantity(1)">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="buy-actions">
                        <button class="btn btn-primary buy-now-btn" onclick="buyNow(${product.id})">
                            <i class="fas fa-credit-card"></i>
                            Comprar Ahora
                        </button>
                        <button class="btn btn-secondary add-cart-btn" onclick="addToCartFromModal(${product.id})">
                            <i class="fas fa-cart-plus"></i>
                            Agregar al Carrito
                        </button>
                    </div>
                    
                    <div class="buy-benefits">
                        <div class="benefit-item">
                            <i class="fas fa-shipping-fast"></i>
                            <span>Envío gratis en compras +$500</span>
                        </div>
                        <div class="benefit-item">
                            <i class="fas fa-shield-alt"></i>
                            <span>Garantía extendida incluida</span>
                        </div>
                        <div class="benefit-item">
                            <i class="fas fa-undo"></i>
                            <span>30 días para devoluciones</span>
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

function updateBuyQuantity(change) {
    const quantityInput = document.getElementById('buy-quantity');
    if (!quantityInput) return;
    
    let newQuantity = parseInt(quantityInput.value) + change;
    newQuantity = Math.max(1, Math.min(10, newQuantity));
    quantityInput.value = newQuantity;
}

function validateBuyQuantity() {
    const quantityInput = document.getElementById('buy-quantity');
    if (!quantityInput) return;
    
    let quantity = parseInt(quantityInput.value);
    if (isNaN(quantity) || quantity < 1) {
        quantity = 1;
    } else if (quantity > 10) {
        quantity = 10;
    }
    quantityInput.value = quantity;
}

function buyNow(productId) {
    const product = getProductById(productId);
    const quantity = parseInt(document.getElementById('buy-quantity')?.value || 1);
    
    if (!product) return;
    
    document.querySelector('.buy-options-modal')?.remove();
    
    const total = getDiscountedPrice(product) * quantity;
    
    if (confirm(`¿Proceder con la compra directa?\n\nProducto: ${product.name}\nCantidad: ${quantity}\nTotal: ${formatPrice(total)}\n\nEsta es una demostración. No se procesará ningún pago real.`)) {
        showNotification(`¡Compra realizada! ${product.name} (${quantity} unidad${quantity > 1 ? 'es' : ''}) por ${formatPrice(total)}`);
        
        let purchaseHistory = JSON.parse(localStorage.getItem('purchaseHistory')) || [];
        purchaseHistory.push({
            id: Date.now(),
            productId: productId,
            quantity: quantity,
            price: getDiscountedPrice(product),
            total: total,
            date: new Date().toISOString(),
            type: 'direct'
        });
        localStorage.setItem('purchaseHistory', JSON.stringify(purchaseHistory));
    }
}

function addToCartFromModal(productId) {
    const quantity = parseInt(document.getElementById('buy-quantity')?.value || 1);
    
    document.querySelector('.buy-options-modal')?.remove();
    
    addToCart(productId, quantity);
    
    const product = getProductById(productId);
    showCartNotification(product, quantity);
}

function addToCart(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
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
    
    return cart;
}

function showCartNotification(product, quantity) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <div class="notification-text">
                <strong>¡Agregado al carrito!</strong>
                <p>${product.name} (${quantity} unidad${quantity > 1 ? 'es' : ''})</p>
            </div>
            <div class="notification-actions">
                <button class="btn btn-small btn-primary" onclick="window.location.href='carrito.html'">
                    Ver Carrito
                </button>
                <button class="btn btn-small btn-secondary" onclick="this.parentElement.parentElement.parentElement.remove()">
                    Continuar
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, 5000);
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const countElements = document.querySelectorAll('.cart-count');
    countElements.forEach(element => {
        element.textContent = cartCount;
    });
}

// Exportar funciones para uso global
window.changeView = changeView;
window.clearAllFilters = clearAllFilters;
window.toggleFavorite = toggleFavorite;
window.toggleFavorites = toggleFavorites;
window.closeFavorites = closeFavorites;
window.viewProduct = viewProduct;
window.showBuyOptions = showBuyOptions;
window.updateBuyQuantity = updateBuyQuantity;
window.validateBuyQuantity = validateBuyQuantity;
window.buyNow = buyNow;
window.addToCartFromModal = addToCartFromModal;