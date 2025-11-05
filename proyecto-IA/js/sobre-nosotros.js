// JavaScript para la página Sobre Nosotros
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

document.addEventListener('DOMContentLoaded', function() {
    initializeAboutPage();
});

function initializeAboutPage() {
    setupEventListeners();
    updateCartCount();
    updateFavoritesCount();
    setupAnimations();
    animateCounters();
    setupTimelineAnimation();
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
        
        if (event.target === favModal) closeFavorites();
        if (event.target === cartModal) closeCart();
    });

    // Hover effects para team members
    setupTeamHoverEffects();
}

function setupAnimations() {
    // Animaciones de entrada para elementos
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

    // Elementos a animar
    const elementsToAnimate = [
        '.mvv-card',
        '.team-member',
        '.achievement-card',
        '.culture-feature',
        '.stat-card'
    ];

    elementsToAnimate.forEach(selector => {
        document.querySelectorAll(selector).forEach(element => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(element);
        });
    });
}

function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = counter.textContent;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(counter, target);
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(counter);
    });
}

function animateCounter(element, target) {
    // Extraer número del texto
    const numericValue = parseInt(target.replace(/[^\d]/g, ''));
    const suffix = target.replace(/[\d]/g, '');
    
    if (isNaN(numericValue)) return;
    
    let current = 0;
    const increment = numericValue / 50;
    const duration = 2000; // 2 segundos
    const stepTime = duration / 50;
    
    const updateCounter = () => {
        if (current < numericValue) {
            current += increment;
            element.textContent = Math.ceil(current) + suffix;
            setTimeout(updateCounter, stepTime);
        } else {
            element.textContent = target;
        }
    };
    
    updateCounter();
}

function setupTimelineAnimation() {
    const timelineItems = document.querySelectorAll('.timeline-item');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, { threshold: 0.5 });
    
    timelineItems.forEach(item => {
        observer.observe(item);
    });
}

function setupTeamHoverEffects() {
    const teamMembers = document.querySelectorAll('.team-member');
    
    teamMembers.forEach(member => {
        const image = member.querySelector('.member-image');
        const overlay = member.querySelector('.member-overlay');
        
        member.addEventListener('mouseenter', () => {
            overlay.style.opacity = '1';
            image.style.transform = 'scale(1.05)';
        });
        
        member.addEventListener('mouseleave', () => {
            overlay.style.opacity = '0';
            image.style.transform = 'scale(1)';
        });
    });
}

// Funciones del carrito y favoritos (reutilizadas)
function updateCartCount() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const countElements = document.querySelectorAll('.cart-count');
    countElements.forEach(element => {
        element.textContent = cartCount;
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
                <a href="productos.html" class="btn btn-primary">
                    Explorar Productos
                </a>
            </div>
        `;
        return;
    }
    
    const favoriteProducts = favorites.map(id => getProductById(id)).filter(Boolean);
    favoritesList.innerHTML = `
        <div class="favorites-grid">
            ${favoriteProducts.map(product => createSimpleProductCard(product)).join('')}
        </div>
    `;
}

function createSimpleProductCard(product) {
    const discountedPrice = getDiscountedPrice(product);
    
    return `
        <div class="simple-product-card">
            <img src="${product.image}" alt="${product.name}">
            <div class="card-content">
                <h4>${product.name}</h4>
                <p class="price">${formatPrice(discountedPrice)}</p>
                <a href="productos.html" class="btn btn-small btn-primary">Ver Producto</a>
            </div>
        </div>
    `;
}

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
                <a href="productos.html" class="btn btn-primary">
                    Ir de Compras
                </a>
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

// Funciones de interacción adicionales
function showTeamMemberDetails(memberName) {
    // Función para mostrar más detalles de un miembro del equipo
    const memberDetails = {
        'Carlos Mendoza': {
            bio: 'Carlos fundó TechZone con la visión de democratizar el acceso a la tecnología. Con más de 15 años de experiencia en el sector, ha liderado la transformación digital de múltiples empresas.',
            achievements: ['MBA en Gestión Tecnológica', 'Emprendedor del Año 2020', 'Speaker en TechConf 2023'],
            quote: 'La tecnología debe servir a las personas, no al revés.'
        },
        'Ana García': {
            bio: 'Ana lidera nuestro equipo técnico con una pasión inquebrantable por la innovación. Su experiencia en arquitectura de sistemas ha sido clave en nuestro crecimiento.',
            achievements: ['PhD en Ciencias de la Computación', 'Certificación AWS Solutions Architect', '10+ patentes tecnológicas'],
            quote: 'La innovación surge cuando la tecnología encuentra propósito.'
        }
        // Agregar más miembros según sea necesario
    };
    
    const details = memberDetails[memberName];
    if (details) {
        // Crear modal con detalles del miembro
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${memberName}</h3>
                    <span class="close" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</span>
                </div>
                <div class="modal-body" style="padding: 1.5rem;">
                    <p style="margin-bottom: 1.5rem;">${details.bio}</p>
                    <h4>Logros Destacados:</h4>
                    <ul style="margin-bottom: 1.5rem;">
                        ${details.achievements.map(achievement => `<li>${achievement}</li>`).join('')}
                    </ul>
                    <blockquote style="font-style: italic; border-left: 3px solid var(--accent-color); padding-left: 1rem; color: var(--text-secondary);">
                        "${details.quote}"
                    </blockquote>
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
}

// Función para mostrar más información sobre logros
function showAchievementDetails(achievementTitle) {
    const achievementDetails = {
        'Mejor Tienda de Tecnología 2023': {
            description: 'Reconocimiento otorgado por la Cámara de Comercio Nacional basado en encuestas de satisfacción del cliente, calidad de productos y servicio postventa.',
            criteria: ['Satisfacción del cliente > 95%', 'Tiempo de respuesta < 2 horas', 'Calidad de productos certificada'],
            date: 'Diciembre 2023'
        },
        'Certificación ISO 9001': {
            description: 'Certificación internacional que reconoce nuestro sistema de gestión de calidad y compromiso con la mejora continua de nuestros procesos.',
            criteria: ['Procesos documentados', 'Mejora continua', 'Satisfacción del cliente', 'Auditorías regulares'],
            date: 'Marzo 2022'
        }
        // Agregar más logros según sea necesario
    };
    
    const details = achievementDetails[achievementTitle];
    if (details) {
        alert(`${achievementTitle}\n\n${details.description}\n\nCriterios:\n${details.criteria.map(c => `• ${c}`).join('\n')}\n\nFecha: ${details.date}`);
    }
}

// Exportar funciones para uso global
window.toggleFavorites = toggleFavorites;
window.closeFavorites = closeFavorites;
window.toggleCart = toggleCart;
window.closeCart = closeCart;
window.showTeamMemberDetails = showTeamMemberDetails;
window.showAchievementDetails = showAchievementDetails;