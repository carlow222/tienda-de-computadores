// Variables globales
let currentCategory = 'all';
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let compareList = JSON.parse(localStorage.getItem('compareList')) || [];
let filteredProducts = products;

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    displayProducts(products);
    updateFavoritesCount();
    updateCompareSelection();
    displayOffers();
    
    // Smooth scrolling para navegación
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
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

    // Filtros de productos
    const priceFilter = document.getElementById('price-filter');
    const brandFilter = document.getElementById('brand-filter');
    
    if (priceFilter) {
        priceFilter.addEventListener('change', applyFilters);
    }
    
    if (brandFilter) {
        brandFilter.addEventListener('change', applyFilters);
    }

    // Formulario de contacto
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }

    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('favorites-modal');
        if (event.target === modal) {
            closeFavorites();
        }
    });
}

// Funciones de navegación y scroll
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function showCategory(category) {
    currentCategory = category;
    const categoryProducts = getProductsByCategory(category);
    
    // Actualizar título
    const title = document.getElementById('products-title');
    const categoryNames = {
        'laptops': 'Laptops',
        'all-in-one': 'Todo en Uno',
        'desktop': 'PCs de Escritorio',
        'all': 'Todos los Productos'
    };
    
    if (title) {
        title.textContent = categoryNames[category] || 'Productos';
    }
    
    // Mostrar productos y aplicar filtros
    filteredProducts = categoryProducts;
    applyFilters();
    
    // Scroll a la sección de productos
    scrollToSection('products-display');
}

// Funciones de filtrado
function applyFilters() {
    let filtered = [...filteredProducts];
    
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
    
    displayProducts(filtered);
}

// Función para mostrar productos
function displayProducts(productsToShow) {
    const productsGrid = document.getElementById('products-grid');
    if (!productsGrid) return;
    
    if (productsToShow.length === 0) {
        productsGrid.innerHTML = `
            <div class="no-products">
                <p>No se encontraron productos que coincidan con los filtros seleccionados.</p>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = productsToShow.map(product => createProductCard(product)).join('');
}

function createProductCard(product) {
    const discountedPrice = getDiscountedPrice(product);
    const isFavorite = favorites.includes(product.id);
    const isInCompare = compareList.includes(product.id);
    
    return `
        <div class="product-card fade-in">
            <button class="favorite-btn ${isFavorite ? 'active' : ''}" 
                    onclick="toggleFavorite(${product.id})">
                <i class="fas fa-heart"></i>
            </button>
            ${product.isOffer ? `<div class="offer-badge">-${product.discount}%</div>` : ''}
            <img src="${product.image}" alt="${product.name}" class="product-image">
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
                    <div class="spec-item">
                        <span class="spec-label">Pantalla:</span>
                        <span class="spec-value">${product.specs.display}</span>
                    </div>
                </div>
                <div class="product-price">
                    ${product.isOffer ? 
                        `<span style="text-decoration: line-through; color: #64748b; font-size: 1rem;">${formatPrice(product.price)}</span><br>` : 
                        ''
                    }
                    ${formatPrice(discountedPrice)}
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-small" onclick="viewProduct(${product.id})">
                        Ver Detalles
                    </button>
                    <button class="btn btn-secondary btn-small ${isInCompare ? 'active' : ''}" 
                            onclick="toggleCompare(${product.id})"
                            ${compareList.length >= 3 && !isInCompare ? 'disabled' : ''}>
                        ${isInCompare ? 'En Comparación' : 'Comparar'}
                    </button>
                </div>
            </div>
        </div>
    `;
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
    const favoriteBtn = document.querySelector(`button[onclick="toggleFavorite(${productId})"]`);
    if (favoriteBtn) {
        favoriteBtn.classList.toggle('active');
    }
    
    // Si el modal de favoritos está abierto, actualizarlo
    const modal = document.getElementById('favorites-modal');
    if (modal && modal.style.display === 'block') {
        displayFavorites();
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
                <p>No tienes productos favoritos aún.</p>
                <button class="btn btn-primary" onclick="closeFavorites(); scrollToSection('productos')">
                    Explorar Productos
                </button>
            </div>
        `;
        return;
    }
    
    const favoriteProducts = favorites.map(id => getProductById(id)).filter(Boolean);
    favoritesList.innerHTML = `
        <div class="products-grid">
            ${favoriteProducts.map(product => createProductCard(product)).join('')}
        </div>
    `;
}

// Funciones de comparación
function toggleCompare(productId) {
    const index = compareList.indexOf(productId);
    
    if (index > -1) {
        compareList.splice(index, 1);
    } else {
        if (compareList.length < 3) {
            compareList.push(productId);
        } else {
            alert('Solo puedes comparar hasta 3 productos a la vez.');
            return;
        }
    }
    
    localStorage.setItem('compareList', JSON.stringify(compareList));
    updateCompareSelection();
    updateComparisonTable();
    
    // Actualizar botones de comparación
    displayProducts(filteredProducts);
}

function updateCompareSelection() {
    const selectedProducts = document.getElementById('selected-products');
    if (!selectedProducts) return;
    
    if (compareList.length === 0) {
        selectedProducts.innerHTML = '<p>No hay productos seleccionados para comparar</p>';
        return;
    }
    
    const compareProducts = compareList.map(id => getProductById(id)).filter(Boolean);
    selectedProducts.innerHTML = compareProducts.map(product => `
        <div class="selected-product">
            <span>${product.name}</span>
            <button class="remove-compare" onclick="toggleCompare(${product.id})">×</button>
        </div>
    `).join('');
}

function updateComparisonTable() {
    const comparisonTable = document.getElementById('comparison-table');
    if (!comparisonTable) return;
    
    if (compareList.length === 0) {
        comparisonTable.innerHTML = '';
        return;
    }
    
    const compareProducts = compareList.map(id => getProductById(id)).filter(Boolean);
    
    comparisonTable.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Característica</th>
                    ${compareProducts.map(product => `<th>${product.name}</th>`).join('')}
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><strong>Marca</strong></td>
                    ${compareProducts.map(product => `<td>${product.brand}</td>`).join('')}
                </tr>
                <tr>
                    <td><strong>Precio</strong></td>
                    ${compareProducts.map(product => `<td>${formatPrice(getDiscountedPrice(product))}</td>`).join('')}
                </tr>
                <tr>
                    <td><strong>CPU</strong></td>
                    ${compareProducts.map(product => `<td>${product.specs.cpu}</td>`).join('')}
                </tr>
                <tr>
                    <td><strong>RAM</strong></td>
                    ${compareProducts.map(product => `<td>${product.specs.ram}</td>`).join('')}
                </tr>
                <tr>
                    <td><strong>Almacenamiento</strong></td>
                    ${compareProducts.map(product => `<td>${product.specs.storage}</td>`).join('')}
                </tr>
                <tr>
                    <td><strong>Pantalla</strong></td>
                    ${compareProducts.map(product => `<td>${product.specs.display}</td>`).join('')}
                </tr>
                <tr>
                    <td><strong>Gráficos</strong></td>
                    ${compareProducts.map(product => `<td>${product.specs.graphics}</td>`).join('')}
                </tr>
            </tbody>
        </table>
    `;
}

// Función para mostrar ofertas
function displayOffers() {
    const offersGrid = document.getElementById('offers-grid');
    if (!offersGrid) return;
    
    const offerProducts = getOfferProducts();
    offersGrid.innerHTML = offerProducts.map(product => `
        <div class="offer-card">
            ${createProductCard(product)}
        </div>
    `).join('');
}

// Función para ver detalles del producto
function viewProduct(productId) {
    const product = getProductById(productId);
    if (!product) return;
    
    alert(`Detalles de ${product.name}:\n\n${product.description}\n\nEspecificaciones:\n• CPU: ${product.specs.cpu}\n• RAM: ${product.specs.ram}\n• Almacenamiento: ${product.specs.storage}\n• Pantalla: ${product.specs.display}\n• Gráficos: ${product.specs.graphics}\n\nPrecio: ${formatPrice(getDiscountedPrice(product))}`);
}

// Función para manejar el formulario de contacto
function handleContactForm(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const message = formData.get('message');
    
    // Simular envío del formulario
    alert(`¡Gracias ${name}! Tu mensaje ha sido enviado correctamente. Te contactaremos pronto a ${email}.`);
    
    // Limpiar formulario
    event.target.reset();
}

// Funciones de utilidad
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Animaciones de scroll
function handleScrollAnimations() {
    const elements = document.querySelectorAll('.fade-in');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    });
    
    elements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

// Inicializar animaciones cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(handleScrollAnimations, 100);
});

// Función para limpiar comparación
function clearComparison() {
    compareList = [];
    localStorage.setItem('compareList', JSON.stringify(compareList));
    updateCompareSelection();
    updateComparisonTable();
    displayProducts(filteredProducts);
}

// Función para limpiar favoritos
function clearFavorites() {
    if (confirm('¿Estás seguro de que quieres eliminar todos los favoritos?')) {
        favorites = [];
        localStorage.setItem('favorites', JSON.stringify(favorites));
        updateFavoritesCount();
        displayFavorites();
        displayProducts(filteredProducts);
    }
}

// Búsqueda de productos (función adicional)
function searchProducts(query) {
    if (!query) {
        displayProducts(filteredProducts);
        return;
    }
    
    const searchResults = filteredProducts.filter(product => 
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.brand.toLowerCase().includes(query.toLowerCase()) ||
        product.description.toLowerCase().includes(query.toLowerCase())
    );
    
    displayProducts(searchResults);
}

// Exportar funciones para uso global
window.scrollToSection = scrollToSection;
window.showCategory = showCategory;
window.toggleFavorite = toggleFavorite;
window.toggleFavorites = toggleFavorites;
window.closeFavorites = closeFavorites;
window.toggleCompare = toggleCompare;
window.viewProduct = viewProduct;
window.clearComparison = clearComparison;
window.clearFavorites = clearFavorites;