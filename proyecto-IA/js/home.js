// JavaScript específico para la página de inicio
document.addEventListener('DOMContentLoaded', function() {
    initializeHome();
});

function initializeHome() {
    setupHomeAnimations();
    displayFeaturedProducts();
    setupScrollEffects();
    setupGlitchEffect();
}

// Configurar animaciones de la página de inicio
function setupHomeAnimations() {
    // Animación de entrada para elementos
    const animatedElements = document.querySelectorAll('.info-card, .category-card');
    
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

    animatedElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

// Mostrar productos destacados
function displayFeaturedProducts() {
    const featuredGrid = document.getElementById('featured-grid');
    if (!featuredGrid) return;

    // Seleccionar 3 productos destacados (uno de cada categoría)
    const featuredProducts = [
        products.find(p => p.id === 4), // ASUS ROG Zephyrus G14 (Laptop gaming)
        products.find(p => p.id === 8), // HP Envy 32 All-in-One
        products.find(p => p.id === 14) // ASUS ROG Strix GT35 (Desktop gaming)
    ].filter(Boolean);

    featuredGrid.innerHTML = featuredProducts.map(product => createFeaturedProductCard(product)).join('');
}

// Crear tarjeta de producto destacado
function createFeaturedProductCard(product) {
    const discountedPrice = getDiscountedPrice(product);
    const isFavorite = favorites.includes(product.id);
    
    return `
        <div class="product-card featured-card fade-in">
            <div class="featured-badge">
                <i class="fas fa-star"></i>
                Destacado
            </div>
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
                </div>
                <div class="product-price">
                    ${product.isOffer ? 
                        `<span style="text-decoration: line-through; color: #666; font-size: 1rem;">${formatPrice(product.price)}</span><br>` : 
                        ''
                    }
                    ${formatPrice(discountedPrice)}
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-small" onclick="viewProduct(${product.id})">
                        <i class="fas fa-eye"></i>
                        Ver Detalles
                    </button>
                    <a href="productos.html" class="btn btn-secondary btn-small">
                        <i class="fas fa-shopping-cart"></i>
                        Ver Más
                    </a>
                </div>
            </div>
        </div>
    `;
}

// Configurar efectos de scroll
function setupScrollEffects() {
    let lastScrollTop = 0;
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Header hide/show effect
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }
        
        // Header background opacity
        if (scrollTop > 50) {
            header.style.background = 'rgba(10, 10, 10, 0.98)';
        } else {
            header.style.background = 'rgba(10, 10, 10, 0.95)';
        }
        
        lastScrollTop = scrollTop;
    });

    // Parallax effect for hero section
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });
}

// Configurar efecto glitch para el título
function setupGlitchEffect() {
    const glitchText = document.querySelector('.glitch-text');
    if (glitchText) {
        glitchText.setAttribute('data-text', glitchText.textContent);
        
        // Efecto glitch aleatorio
        setInterval(() => {
            if (Math.random() > 0.95) {
                glitchText.classList.add('glitch-active');
                setTimeout(() => {
                    glitchText.classList.remove('glitch-active');
                }, 200);
            }
        }, 100);
    }
}

// Función para manejar favoritos (reutilizada del main.js)
function toggleFavorite(productId) {
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const index = favorites.indexOf(productId);
    
    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push(productId);
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    
    // Actualizar UI
    const favoriteBtn = document.querySelector(`button[onclick="toggleFavorite(${productId})"]`);
    if (favoriteBtn) {
        favoriteBtn.classList.toggle('active');
    }
    
    // Actualizar contador en el header
    updateFavoritesCount();
}

// Actualizar contador de favoritos
function updateFavoritesCount() {
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const countElement = document.querySelector('.favorites-count');
    if (countElement) {
        countElement.textContent = favorites.length;
    }
}

// Función para ver detalles del producto
function viewProduct(productId) {
    const product = getProductById(productId);
    if (!product) return;
    
    // Crear modal personalizado para mostrar detalles
    const modal = document.createElement('div');
    modal.className = 'product-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${product.name}</h3>
                <span class="close" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</span>
            </div>
            <div class="modal-body">
                <img src="${product.image}" alt="${product.name}" style="width: 100%; max-width: 400px; border-radius: 8px; margin-bottom: 1rem;">
                <p><strong>Marca:</strong> ${product.brand}</p>
                <p><strong>Descripción:</strong> ${product.description}</p>
                <h4>Especificaciones:</h4>
                <ul>
                    <li><strong>CPU:</strong> ${product.specs.cpu}</li>
                    <li><strong>RAM:</strong> ${product.specs.ram}</li>
                    <li><strong>Almacenamiento:</strong> ${product.specs.storage}</li>
                    <li><strong>Pantalla:</strong> ${product.specs.display}</li>
                    <li><strong>Gráficos:</strong> ${product.specs.graphics}</li>
                </ul>
                <div class="modal-price">
                    <strong>Precio: ${formatPrice(getDiscountedPrice(product))}</strong>
                </div>
                <div class="modal-actions">
                    <a href="productos.html" class="btn btn-primary">Ver Todos los Productos</a>
                    <button class="btn btn-secondary" onclick="this.parentElement.parentElement.parentElement.parentElement.remove()">Cerrar</button>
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

// Inicializar contador de favoritos al cargar
document.addEventListener('DOMContentLoaded', () => {
    updateFavoritesCount();
});

// Smooth scroll para enlaces internos
document.addEventListener('DOMContentLoaded', function() {
    // Setup menu toggle for mobile
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
});

// Exportar funciones para uso global
window.toggleFavorite = toggleFavorite;
window.viewProduct = viewProduct;