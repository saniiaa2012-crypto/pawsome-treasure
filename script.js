// ===== PRODUCT DATA =====
const products = [
    { id: 1, name: "Premium Dog Kibble", category: "Food & Treats", price: 1299, oldPrice: 1599, rating: 4.8, reviews: 234, badge: "hot", image: "images/products.png", desc: "Grain-free nutrition for active dogs" },
    { id: 2, name: "Organic Cat Treats", category: "Food & Treats", price: 449, oldPrice: 599, rating: 4.9, reviews: 189, badge: "new", image: "images/products.png", desc: "Natural, no preservatives" },
    { id: 3, name: "Luxury Pet Bed – Cloud", category: "Accessories", price: 2499, oldPrice: 3299, rating: 4.7, reviews: 156, badge: "sale", image: "images/products.png", desc: "Ultra-soft memory foam bed" },
    { id: 4, name: "Interactive Ball Launcher", category: "Toys", price: 1899, oldPrice: null, rating: 4.6, reviews: 98, badge: "new", image: "images/products.png", desc: "Hours of fetch fun" },
    { id: 5, name: "Gentle Grooming Brush", category: "Grooming", price: 699, oldPrice: 899, rating: 4.8, reviews: 312, badge: "hot", image: "images/products.png", desc: "De-shedding & gentle care" },
    { id: 6, name: "Reflective Safety Collar", category: "Accessories", price: 599, oldPrice: null, rating: 4.5, reviews: 201, badge: null, image: "images/products.png", desc: "Night-safe for walks" },
    { id: 7, name: "Catnip Mouse Toy Set", category: "Toys", price: 349, oldPrice: 499, rating: 4.7, reviews: 276, badge: "sale", image: "images/products.png", desc: "Set of 5 plush toys" },
    { id: 8, name: "Lavender Pet Shampoo", category: "Grooming", price: 549, oldPrice: 749, rating: 4.9, reviews: 143, badge: "new", image: "images/products.png", desc: "Soothing & fragrant wash" },
    { id: 9, name: "Dog Dental Chew Sticks", category: "Food & Treats", price: 399, oldPrice: null, rating: 4.6, reviews: 167, badge: null, image: "images/products.png", desc: "Promotes dental health" },
    { id: 10, name: "Cat Climbing Tower", category: "Accessories", price: 3999, oldPrice: 4999, rating: 4.8, reviews: 88, badge: "sale", image: "images/products.png", desc: "Multi-level scratching post" },
    { id: 11, name: "Puppy Training Pads", category: "Dog Care", price: 799, oldPrice: 999, rating: 4.5, reviews: 334, badge: "hot", image: "images/products.png", desc: "Super absorbent, leak-proof" },
    { id: 12, name: "Flea & Tick Spray", category: "Grooming", price: 649, oldPrice: null, rating: 4.4, reviews: 211, badge: null, image: "images/products.png", desc: "Natural herbal formula" }
];

// ===== STATE =====
let cart = JSON.parse(localStorage.getItem('pawsome_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('pawsome_wishlist')) || [];

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartCount();
    updateWishlistCount();
    initScrollAnimations();
    initNavbar();
    initForms();
});

// ===== RENDER PRODUCTS =====
function renderProducts(filter = 'all', searchQuery = '') {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    let filtered = products;
    if (filter !== 'all') {
        filtered = products.filter(p => p.category.toLowerCase().includes(filter.toLowerCase()));
    }
    if (searchQuery) {
        filtered = filtered.filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    grid.innerHTML = filtered.map(p => `
    <div class="product-card animate-on-scroll visible" data-id="${p.id}">
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <div class="product-badges">
          ${p.badge === 'new' ? '<span class="badge-new">New</span>' : ''}
          ${p.badge === 'sale' ? '<span class="badge-sale">Sale</span>' : ''}
          ${p.badge === 'hot' ? '<span class="badge-hot">Hot</span>' : ''}
        </div>
        <button class="product-wishlist ${wishlist.includes(p.id) ? 'active' : ''}" 
          onclick="toggleWishlist(${p.id})" aria-label="Add to wishlist">
          ${wishlist.includes(p.id) ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3>${p.name}</h3>
        <div class="product-rating">
          <span class="stars">${'⭐'.repeat(Math.floor(p.rating))}</span>
          <span>${p.rating} (${p.reviews})</span>
        </div>
        <div class="product-price">
          <div>
            <span class="price">₹${p.price.toLocaleString()}</span>
            ${p.oldPrice ? `<span class="old-price">₹${p.oldPrice.toLocaleString()}</span>` : ''}
          </div>
          <button class="btn-add-cart" onclick="addToCart(${p.id})" aria-label="Add to cart">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// ===== CART =====
function addToCart(productId) {
    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id: productId, qty: 1 });
    }
    saveCart();
    updateCartCount();
    const product = products.find(p => p.id === productId);
    showToast(`${product.name} added to cart! 🛒`, 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCartPage();
}

function updateQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            removeFromCart(productId);
            return;
        }
    }
    saveCart();
    renderCartPage();
}

function saveCart() {
    localStorage.setItem('pawsome_cart', JSON.stringify(cart));
}

function updateCartCount() {
    const badges = document.querySelectorAll('#cartCount');
    const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
    badges.forEach(b => b.textContent = totalItems);
}

// ===== WISHLIST =====
function toggleWishlist(productId) {
    const idx = wishlist.indexOf(productId);
    if (idx > -1) {
        wishlist.splice(idx, 1);
        showToast('Removed from wishlist', 'info');
    } else {
        wishlist.push(productId);
        const p = products.find(p => p.id === productId);
        showToast(`${p.name} added to wishlist! ♥`, 'success');
    }
    localStorage.setItem('pawsome_wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
    renderProducts(currentFilter || 'all');
}

function updateWishlistCount() {
    const badge = document.getElementById('wishlistCount');
    if (badge) badge.textContent = wishlist.length;
}

let currentFilter = 'all';

// ===== FILTER (Shop Page) =====
function setFilter(filter, btn) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderProducts(filter, document.querySelector('.search-bar input')?.value || '');
}

// ===== CART PAGE =====
function renderCartPage() {
    const cartItemsEl = document.getElementById('cartItems');
    const cartSummaryEl = document.getElementById('cartSummary');
    if (!cartItemsEl) return;

    if (cart.length === 0) {
        cartItemsEl.innerHTML = `
      <div style="text-align:center; padding:60px 20px;">
        <div style="font-size:4rem; margin-bottom:16px;">🛒</div>
        <h3 style="margin-bottom:10px;">Your cart is empty</h3>
        <p style="color:var(--text-light); margin-bottom:20px;">Looks like you haven't added anything yet!</p>
        <a href="shop.html" class="btn-primary">Start Shopping</a>
      </div>`;
        if (cartSummaryEl) cartSummaryEl.style.display = 'none';
        return;
    }

    let subtotal = 0;
    cartItemsEl.innerHTML = cart.map(item => {
        const p = products.find(prod => prod.id === item.id);
        if (!p) return '';
        const itemTotal = p.price * item.qty;
        subtotal += itemTotal;
        return `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.name}" class="cart-item-img">
        <div class="cart-item-info">
          <h4>${p.name}</h4>
          <p>${p.category}</p>
        </div>
        <div class="cart-qty">
          <button onclick="updateQty(${p.id}, -1)">−</button>
          <span>${item.qty}</span>
          <button onclick="updateQty(${p.id}, 1)">+</button>
        </div>
        <span class="cart-item-price">₹${itemTotal.toLocaleString()}</span>
        <button class="cart-item-remove" onclick="removeFromCart(${p.id})">✕</button>
      </div>`;
    }).join('');

    const shipping = subtotal >= 999 ? 0 : 99;
    const total = subtotal + shipping;

    if (cartSummaryEl) {
        cartSummaryEl.style.display = 'block';
        cartSummaryEl.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>₹${subtotal.toLocaleString()}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE 🎉' : '₹' + shipping}</span></div>
      <div class="summary-row"><span>Discount</span><span style="color:var(--accent-mint);">-₹0</span></div>
      <div class="summary-row total"><span>Total</span><span>₹${total.toLocaleString()}</span></div>
      <button class="btn-primary" onclick="showToast('Order placed successfully! 🎉','success')">
        Proceed to Checkout <i class="fas fa-arrow-right"></i>
      </button>`;
    }
}

// ===== NAVBAR =====
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
        navbar?.classList.toggle('scrolled', window.scrollY > 50);
        const backToTop = document.getElementById('backToTop');
        backToTop?.classList.toggle('visible', window.scrollY > 400);
    });

    hamburger?.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks?.classList.toggle('active');
    });

    document.getElementById('backToTop')?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), i * 80);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
}

// ===== FORMS =====
function initForms() {
    document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Welcome to the Pawsome family! 🎉', 'success');
        e.target.reset();
    });

    document.getElementById('loginForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        closeModal('loginModal');
        showToast('Logged in successfully! Welcome back! 🐾', 'success');
    });

    document.getElementById('signupForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        closeModal('signupModal');
        showToast('Account created! Welcome to Pawsome! 🎉', 'success');
    });

    document.getElementById('contactForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Message sent! We\'ll get back to you soon 💌', 'success');
        e.target.reset();
    });

    // Search
    document.querySelector('.search-bar input')?.addEventListener('input', (e) => {
        renderProducts(currentFilter, e.target.value);
    });
}

// ===== MODALS =====
function openModal(id) {
    document.getElementById(id)?.classList.add('active');
}
function closeModal(id) {
    document.getElementById(id)?.classList.remove('active');
}
function switchModal(from, to) {
    closeModal(from);
    setTimeout(() => openModal(to), 200);
}

// Close modal on overlay click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
    }
});

// ===== TOAST =====
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : 'ℹ️'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
