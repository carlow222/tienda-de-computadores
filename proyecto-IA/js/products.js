// Datos de productos
const products = [
    // Laptops
    {
        id: 1,
        name: "Dell XPS 13",
        brand: "Dell",
        category: "laptops",
        price: 1299,
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i7-1165G7",
            ram: "16GB LPDDR4x",
            storage: "512GB SSD",
            display: "13.4\" FHD+",
            graphics: "Intel Iris Xe"
        },
        description: "Ultrabook premium con diseño elegante y rendimiento excepcional",
        isOffer: false,
        discount: 0
    },
    {
        id: 2,
        name: "HP Spectre x360",
        brand: "HP",
        category: "laptops",
        price: 1499,
        image: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i7-1255U",
            ram: "16GB DDR4",
            storage: "1TB SSD",
            display: "13.5\" 3K2K Touch",
            graphics: "Intel Iris Xe"
        },
        description: "Laptop convertible 2-en-1 con pantalla táctil",
        isOffer: true,
        discount: 15
    },
    {
        id: 3,
        name: "Lenovo ThinkPad X1 Carbon",
        brand: "Lenovo",
        category: "laptops",
        price: 1799,
        image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i7-1260P",
            ram: "32GB LPDDR5",
            storage: "1TB SSD",
            display: "14\" WUXGA",
            graphics: "Intel Iris Xe"
        },
        description: "Laptop empresarial ultraliviana con certificación militar",
        isOffer: false,
        discount: 0
    },
    {
        id: 4,
        name: "ASUS ROG Zephyrus G14",
        brand: "ASUS",
        category: "laptops",
        price: 2299,
        image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400&h=300&fit=crop",
        specs: {
            cpu: "AMD Ryzen 9 6900HS",
            ram: "32GB DDR5",
            storage: "1TB SSD",
            display: "14\" QHD 120Hz",
            graphics: "RTX 3070 Ti"
        },
        description: "Laptop gaming compacta con máximo rendimiento",
        isOffer: true,
        discount: 10
    },
    {
        id: 5,
        name: "MacBook Air M2",
        brand: "Apple",
        category: "laptops",
        price: 1199,
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop",
        specs: {
            cpu: "Apple M2",
            ram: "8GB Unified",
            storage: "256GB SSD",
            display: "13.6\" Liquid Retina",
            graphics: "Apple M2 GPU"
        },
        description: "Ultrabook con chip M2 y diseño renovado",
        isOffer: false,
        discount: 0
    },
    {
        id: 6,
        name: "HP Pavilion Gaming",
        brand: "HP",
        category: "laptops",
        price: 899,
        image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&h=300&fit=crop",
        specs: {
            cpu: "AMD Ryzen 5 5600H",
            ram: "16GB DDR4",
            storage: "512GB SSD",
            display: "15.6\" FHD 144Hz",
            graphics: "GTX 1660 Ti"
        },
        description: "Laptop gaming accesible con excelente relación precio-rendimiento",
        isOffer: true,
        discount: 20
    },

    // Todo en Uno (All-in-One)
    {
        id: 7,
        name: "Dell Inspiron 27 7000",
        brand: "Dell",
        category: "all-in-one",
        price: 1599,
        image: "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i7-1255U",
            ram: "16GB DDR4",
            storage: "512GB SSD + 1TB HDD",
            display: "27\" 4K UHD Touch",
            graphics: "Intel Iris Xe"
        },
        description: "Todo en uno elegante con pantalla 4K táctil",
        isOffer: false,
        discount: 0
    },
    {
        id: 8,
        name: "HP Envy 32 All-in-One",
        brand: "HP",
        category: "all-in-one",
        price: 1899,
        image: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i7-11700",
            ram: "32GB DDR4",
            storage: "1TB SSD",
            display: "31.5\" 4K UHD",
            graphics: "NVIDIA GTX 1650"
        },
        description: "Estación de trabajo todo en uno con pantalla premium",
        isOffer: true,
        discount: 12
    },
    {
        id: 9,
        name: "Lenovo IdeaCentre AIO 5",
        brand: "Lenovo",
        category: "all-in-one",
        price: 1299,
        image: "https://images.unsplash.com/photo-1551739440-5dd934d3a94a?w=400&h=300&fit=crop",
        specs: {
            cpu: "AMD Ryzen 7 5700U",
            ram: "16GB DDR4",
            storage: "512GB SSD",
            display: "27\" QHD",
            graphics: "AMD Radeon Graphics"
        },
        description: "Todo en uno con procesador AMD y diseño moderno",
        isOffer: false,
        discount: 0
    },
    {
        id: 10,
        name: "ASUS Zen AiO 24",
        brand: "ASUS",
        category: "all-in-one",
        price: 999,
        image: "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i5-1135G7",
            ram: "8GB DDR4",
            storage: "256GB SSD + 1TB HDD",
            display: "23.8\" FHD",
            graphics: "Intel Iris Xe"
        },
        description: "Todo en uno compacto ideal para el hogar",
        isOffer: true,
        discount: 18
    },

    // PCs de Escritorio
    {
        id: 11,
        name: "Dell OptiPlex 7090",
        brand: "Dell",
        category: "desktop",
        price: 1199,
        image: "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i7-11700",
            ram: "16GB DDR4",
            storage: "512GB SSD",
            display: "No incluye monitor",
            graphics: "Intel UHD Graphics"
        },
        description: "PC empresarial compacto y eficiente",
        isOffer: false,
        discount: 0
    },
    {
        id: 12,
        name: "HP Pavilion Desktop",
        brand: "HP",
        category: "desktop",
        price: 899,
        image: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400&h=300&fit=crop",
        specs: {
            cpu: "AMD Ryzen 5 5600G",
            ram: "16GB DDR4",
            storage: "256GB SSD + 1TB HDD",
            display: "No incluye monitor",
            graphics: "AMD Radeon Graphics"
        },
        description: "PC de escritorio versátil para uso doméstico",
        isOffer: true,
        discount: 15
    },
    {
        id: 13,
        name: "Lenovo Legion Tower 5i",
        brand: "Lenovo",
        category: "desktop",
        price: 2499,
        image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i7-12700KF",
            ram: "32GB DDR4",
            storage: "1TB SSD",
            display: "No incluye monitor",
            graphics: "RTX 3070"
        },
        description: "PC gaming de alto rendimiento",
        isOffer: false,
        discount: 0
    },
    {
        id: 14,
        name: "ASUS ROG Strix GT35",
        brand: "ASUS",
        category: "desktop",
        price: 3299,
        image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i9-12900KF",
            ram: "32GB DDR4",
            storage: "1TB SSD + 2TB HDD",
            display: "No incluye monitor",
            graphics: "RTX 3080"
        },
        description: "Estación de gaming premium con RGB",
        isOffer: true,
        discount: 8
    },
    {
        id: 15,
        name: "HP OMEN 45L",
        brand: "HP",
        category: "desktop",
        price: 1999,
        image: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400&h=300&fit=crop",
        specs: {
            cpu: "AMD Ryzen 7 5700G",
            ram: "16GB DDR4",
            storage: "512GB SSD + 1TB HDD",
            display: "No incluye monitor",
            graphics: "RTX 3060 Ti"
        },
        description: "PC gaming con diseño elegante y RGB personalizable",
        isOffer: false,
        discount: 0
    },
    {
        id: 16,
        name: "Dell XPS Desktop",
        brand: "Dell",
        category: "desktop",
        price: 1799,
        image: "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400&h=300&fit=crop",
        specs: {
            cpu: "Intel Core i7-12700",
            ram: "32GB DDR4",
            storage: "1TB SSD",
            display: "No incluye monitor",
            graphics: "RTX 3060"
        },
        description: "PC de alto rendimiento para creativos y profesionales",
        isOffer: true,
        discount: 10
    }
];

// Función para obtener productos por categoría
function getProductsByCategory(category) {
    if (category === 'all') {
        return products;
    }
    return products.filter(product => product.category === category);
}

// Función para obtener productos en oferta
function getOfferProducts() {
    return products.filter(product => product.isOffer);
}

// Función para obtener producto por ID
function getProductById(id) {
    return products.find(product => product.id === id);
}

// Función para filtrar productos por precio
function filterProductsByPrice(products, priceRange) {
    if (!priceRange) return products;
    
    const [min, max] = priceRange.split('-').map(p => p.replace('+', ''));
    const minPrice = parseInt(min);
    const maxPrice = max ? parseInt(max) : Infinity;
    
    return products.filter(product => {
        const price = product.isOffer ? 
            product.price * (1 - product.discount / 100) : 
            product.price;
        return price >= minPrice && price <= maxPrice;
    });
}

// Función para filtrar productos por marca
function filterProductsByBrand(products, brand) {
    if (!brand) return products;
    return products.filter(product => product.brand === brand);
}

// Función para obtener el precio con descuento
function getDiscountedPrice(product) {
    if (product.isOffer) {
        return Math.round(product.price * (1 - product.discount / 100));
    }
    return product.price;
}

// Función para formatear precio
function formatPrice(price) {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0
    }).format(price);
}