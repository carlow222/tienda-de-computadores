// JavaScript para la página de contacto
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

document.addEventListener('DOMContentLoaded', function() {
    initializeContactPage();
});

function initializeContactPage() {
    setupEventListeners();
    updateCartCount();
    updateFavoritesCount();
    setupAnimations();
    setupFormValidation();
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

    document.querySelectorAll('.method-card, .faq-item, .info-card').forEach(element => {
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
        const text = counter.textContent;
        
        // Animación especial para diferentes tipos de contadores
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (text.includes('%')) {
                        animatePercentage(counter, parseInt(text));
                    } else if (text.includes('h')) {
                        counter.style.animation = 'pulse 2s infinite';
                    } else {
                        counter.style.animation = 'glow 2s ease-in-out infinite alternate';
                    }
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(counter);
    });
}

function animatePercentage(element, target) {
    let current = 0;
    const increment = target / 50;
    
    const updateCounter = () => {
        if (current < target) {
            current += increment;
            element.textContent = Math.ceil(current) + '%';
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target + '%';
        }
    };
    
    updateCounter();
}

function setupFormValidation() {
    const form = document.getElementById('contact-form');
    const inputs = form.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    // Limpiar errores previos
    clearFieldError(event);
    
    // Validaciones específicas
    if (field.required && !value) {
        showFieldError(field, 'Este campo es obligatorio');
        return false;
    }
    
    if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            showFieldError(field, 'Ingresa un email válido');
            return false;
        }
    }
    
    if (field.type === 'tel' && value) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
            showFieldError(field, 'Ingresa un teléfono válido');
            return false;
        }
    }
    
    return true;
}

function showFieldError(field, message) {
    const formGroup = field.closest('.form-group');
    
    // Remover error previo
    const existingError = formGroup.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Agregar nuevo error
    const errorElement = document.createElement('span');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    formGroup.appendChild(errorElement);
    
    field.classList.add('error');
}

function clearFieldError(event) {
    const field = event.target;
    const formGroup = field.closest('.form-group');
    const errorElement = formGroup.querySelector('.field-error');
    
    if (errorElement) {
        errorElement.remove();
    }
    
    field.classList.remove('error');
}

function handleContactForm(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    // Validar todos los campos
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField({ target: input })) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        showNotification('Por favor, corrige los errores en el formulario', 'error');
        return;
    }
    
    // Simular envío del formulario
    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        const firstName = formData.get('firstName');
        const subject = formData.get('subject');
        
        showNotification(`¡Gracias ${firstName}! Tu mensaje sobre "${getSubjectText(subject)}" ha sido enviado correctamente. Te contactaremos pronto.`);
        
        // Limpiar formulario
        form.reset();
        
        // Restaurar botón
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Si se suscribió al newsletter, guardar preferencia
        if (formData.get('newsletter')) {
            localStorage.setItem('newsletter_subscribed', 'true');
        }
        
    }, 2000);
}

function getSubjectText(subject) {
    const subjects = {
        'soporte-tecnico': 'Soporte Técnico',
        'consulta-producto': 'Consulta de Producto',
        'cotizacion': 'Solicitar Cotización',
        'garantia': 'Garantía y Devoluciones',
        'facturacion': 'Facturación',
        'sugerencia': 'Sugerencias',
        'otro': 'Consulta General'
    };
    return subjects[subject] || 'Consulta General';
}

// Funciones de FAQ
function toggleFAQ(questionElement) {
    const faqItem = questionElement.closest('.faq-item');
    const answer = faqItem.querySelector('.faq-answer');
    const icon = questionElement.querySelector('i');
    
    // Cerrar otros FAQs abiertos
    document.querySelectorAll('.faq-item.active').forEach(item => {
        if (item !== faqItem) {
            item.classList.remove('active');
            item.querySelector('.faq-answer').style.maxHeight = '0';
            item.querySelector('.faq-question i').style.transform = 'rotate(0deg)';
        }
    });
    
    // Toggle FAQ actual
    faqItem.classList.toggle('active');
    
    if (faqItem.classList.contains('active')) {
        answer.style.maxHeight = answer.scrollHeight + 'px';
        icon.style.transform = 'rotate(180deg)';
    } else {
        answer.style.maxHeight = '0';
        icon.style.transform = 'rotate(0deg)';
    }
}

// Funciones de contacto
function openLiveChat() {
    // Simular apertura de chat en vivo
    showNotification('Conectando con un agente... Por favor espera un momento.');
    
    setTimeout(() => {
        alert('¡Hola! Soy María, tu asistente virtual de TechZone.\n\n¿En qué puedo ayudarte hoy?\n\n(Esta es una demostración del chat en vivo)');
    }, 2000);
}

function openMap() {
    // Abrir Google Maps con la ubicación
    const address = 'Av. Tecnología 123, Ciudad Tech, CT 12345';
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    window.open(mapsUrl, '_blank');
}

function showTerms() {
    // Mostrar términos y condiciones
    const termsModal = document.createElement('div');
    termsModal.className = 'modal';
    termsModal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Términos y Condiciones</h3>
                <span class="close" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</span>
            </div>
            <div class="modal-body" style="max-height: 400px; overflow-y: auto; padding: 1.5rem;">
                <h4>1. Aceptación de Términos</h4>
                <p>Al utilizar nuestros servicios, aceptas estos términos y condiciones.</p>
                
                <h4>2. Privacidad de Datos</h4>
                <p>Protegemos tu información personal según nuestra política de privacidad.</p>
                
                <h4>3. Uso del Servicio</h4>
                <p>Nuestros servicios están destinados para uso legítimo y comercial.</p>
                
                <h4>4. Garantías</h4>
                <p>Ofrecemos garantías según los términos específicos de cada producto.</p>
                
                <h4>5. Limitación de Responsabilidad</h4>
                <p>Nuestra responsabilidad está limitada según las leyes aplicables.</p>
                
                <div style="margin-top: 2rem; text-align: center;">
                    <button class="btn btn-primary" onclick="this.parentElement.parentElement.parentElement.parentElement.remove()">
                        Entendido
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(termsModal);
    
    // Cerrar modal al hacer clic fuera
    termsModal.addEventListener('click', (e) => {
        if (e.target === termsModal) {
            termsModal.remove();
        }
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
    }, 5000);
}

// Exportar funciones para uso global
window.handleContactForm = handleContactForm;
window.toggleFAQ = toggleFAQ;
window.openLiveChat = openLiveChat;
window.openMap = openMap;
window.showTerms = showTerms;
window.toggleFavorites = toggleFavorites;
window.closeFavorites = closeFavorites;
window.toggleCart = toggleCart;
window.closeCart = closeCart;