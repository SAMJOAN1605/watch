/* ============================================
   CHECKOUT PAGE JAVASCRIPT - OPTIMIZED
   File: checkout.js
   ============================================ */

// Configuration
const CONFIG = {
    promoCodes: {
        'WAYNES10': { type: 'percentage', value: 10 },
        'FIRST20': { type: 'percentage', value: 20 },
        'SAVE500': { type: 'flat', value: 500 },
        'WELCOME15': { type: 'percentage', value: 15 }
    }
};

// State management
const state = {
    appliedPromo: null,
    cart: [],
    subtotal: 0,
    discount: 0,
    total: 0
};

// ============================================
// CART MANAGEMENT
// ============================================

function getCartItems() {
    try {
        const cart = localStorage.getItem('waynesCart');
        return cart ? JSON.parse(cart) : CONFIG.demoCart;
    } catch (error) {
        console.error('Error loading cart:', error);
        return CONFIG.demoCart;
    }
}

function calculateSubtotal(items = state.cart) {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function calculateDiscount(subtotal) {
    if (!state.appliedPromo) return 0;
    
    const { type, value } = state.appliedPromo;
    return type === 'flat' 
        ? Math.min(value, subtotal)
        : Math.floor((subtotal * value) / 100);
}

function updateState() {
    state.cart = getCartItems();
    state.subtotal = calculateSubtotal();
    state.discount = calculateDiscount(state.subtotal);
    state.total = Math.max(0, state.subtotal - state.discount);
}

// ============================================
// UI RENDERING
// ============================================

function renderCartItems() {
    const container = document.getElementById('checkout-items');
    if (!container) return;

    if (state.cart.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #999;">
                <i class="bi bi-cart-x" style="font-size: 3rem;"></i>
                <p style="margin: 1rem 0;">Your cart is empty</p>
                <a href="shop.html" class="cta-btn primary">Shop Now</a>
            </div>
        `;
        return;
    }

    container.innerHTML = state.cart.map(item => `
        <div class="summary-item">
            <img src="${item.image}" alt="${item.name}" onerror="this.src='watch.jpg'">
            <div class="summary-item-details">
                <h4>${item.name}</h4>
                <p>${item.description || 'Premium watch'}</p>
            </div>
            <div class="summary-item-price">
                <div class="price">₹${item.price.toLocaleString('en-IN')}</div>
                <div class="quantity">Qty: ${item.quantity}</div>
            </div>
        </div>
    `).join('');
}

function renderPrices() {
    const elements = {
        subtotal: document.getElementById('checkout-subtotal'),
        discount: document.getElementById('checkout-discount'),
        total: document.getElementById('checkout-total'),
        discountRow: document.querySelector('.discount-row')
    };

    if (elements.subtotal) {
        elements.subtotal.textContent = '₹' + state.subtotal.toLocaleString('en-IN');
    }

    if (elements.discount && elements.discountRow) {
        if (state.discount > 0) {
            elements.discountRow.style.display = 'flex';
            elements.discount.textContent = '-₹' + state.discount.toLocaleString('en-IN');
        } else {
            elements.discountRow.style.display = 'none';
        }
    }

    if (elements.total) {
        elements.total.textContent = '₹' + state.total.toLocaleString('en-IN');
    }
}

function showPromoMessage(message, type) {
    const messageEl = document.getElementById('promo-message');
    if (messageEl) {
        messageEl.textContent = message;
        messageEl.className = type;
        messageEl.style.display = 'block';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            messageEl.style.display = 'none';
        }, 5000);
    }
}

// ============================================
// PROMO CODE HANDLING
// ============================================

function applyPromoCode() {
    const input = document.getElementById('promo-code');
    if (!input) return;

    const code = input.value.trim().toUpperCase();

    if (!code) {
        showPromoMessage('Please enter a promo code', 'error');
        return;
    }

    const promo = CONFIG.promoCodes[code];

    if (promo) {
        state.appliedPromo = promo;
        updateState();
        renderPrices();

        const savedAmount = state.discount;
        const message = promo.type === 'flat'
            ? `✅ Code applied! You saved ₹${savedAmount.toLocaleString('en-IN')}`
            : `✅ ${promo.value}% discount applied! You saved ₹${savedAmount.toLocaleString('en-IN')}`;
        
        showPromoMessage(message, 'success');
        input.value = '';
    } else {
        state.appliedPromo = null;
        updateState();
        renderPrices();
        showPromoMessage('❌ Invalid promo code', 'error');
    }
}

// ============================================
// PAYMENT METHOD HANDLING
// ============================================

function initPaymentToggle() {
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const cardForm = document.getElementById('card-details');
    
    if (!cardForm) return;

    paymentRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            cardForm.style.display = radio.value === 'card' ? 'block' : 'none';
        });
    });
}

function formatCardNumber() {
    const cardInput = document.getElementById('cardNumber');
    if (!cardInput) return;

    cardInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
        e.target.value = value.match(/.{1,4}/g)?.join(' ') || value;
    });
}

function formatExpiryDate() {
    const expiryInput = document.getElementById('expiry');
    if (!expiryInput) return;

    expiryInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        e.target.value = value;
    });
}

// ============================================
// FORM VALIDATION
// ============================================

function validateForm() {
    const form = document.getElementById('checkout-form');
    if (!form) return false;

    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    let firstError = null;

    requiredFields.forEach(field => {
        const value = field.value.trim();
        const isFieldValid = value.length > 0;

        field.style.borderColor = isFieldValid ? '#e0e0e0' : '#f00';
        
        if (!isFieldValid) {
            isValid = false;
            if (!firstError) firstError = field;
        }
    });

    // Scroll to first error
    if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
    }

    return isValid;
}

function initRealTimeValidation() {
    const inputs = document.querySelectorAll('input[required], select[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            this.style.borderColor = this.value.trim() ? '#e0e0e0' : '#f00';
        });

        input.addEventListener('input', function() {
            if (this.value.trim()) {
                this.style.borderColor = '#e0e0e0';
            }
        });
    });
}

// ============================================
// ORDER PLACEMENT
// ============================================

function placeOrder() {
    // Validate cart
    if (state.cart.length === 0) {
        alert('Your cart is empty! Please add items before checkout.');
        window.location.href = 'shop.html';
        return;
    }

    // Validate form
    if (!validateForm()) {
        alert('Please fill in all required fields');
        return;
    }

    // Show loading state
    const btn = document.getElementById('place-order');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Processing...';
    btn.disabled = true;

    // Simulate processing delay
    setTimeout(() => {
        try {
            // Get form data
            const form = document.getElementById('checkout-form');
            const formData = new FormData(form);

            // Create order object
            const orderData = {
                orderId: 'ORD-' + Date.now(),
                orderDate: new Date().toISOString(),
                customer: {
                    firstName: formData.get('firstName'),
                    lastName: formData.get('lastName'),
                    email: formData.get('email'),
                    phone: formData.get('phone')
                },
                shipping: {
                    address: formData.get('address'),
                    apartment: formData.get('apartment'),
                    city: formData.get('city'),
                    state: formData.get('state'),
                    zipCode: formData.get('zipCode'),
                    country: formData.get('country')
                },
                payment: formData.get('payment'),
                items: state.cart,
                subtotal: state.subtotal,
                discount: state.discount,
                total: state.total,
                notes: formData.get('orderNotes')
            };

            // Save order to localStorage
            localStorage.setItem('lastOrder', JSON.stringify(orderData));

            // Clear cart
            localStorage.removeItem('waynesCart');

            // Redirect to success page
            window.location.href = 'order-success.html';

        } catch (error) {
            console.error('Order placement error:', error);
            alert('There was an error processing your order. Please try again.');
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    }, 1000);
}

// ============================================
// CART BADGE UPDATE
// ============================================

function updateCartBadge() {
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartLink = document.querySelector('a[href="cart.html"]');
    
    if (!cartLink || totalItems === 0) return;

    let badge = cartLink.querySelector('.cart-badge');
    
    if (!badge) {
        badge = document.createElement('span');
        badge.className = 'cart-badge';
        cartLink.style.position = 'relative';
        cartLink.appendChild(badge);
    }

    badge.textContent = totalItems;
    badge.style.cssText = `
        position: absolute;
        top: -8px;
        right: -8px;
        background: #f00;
        color: #fff;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-weight: 700;
    `;
}

// ============================================
// INITIALIZATION
// ============================================

function init() {
    console.log('🛒 Checkout page initializing...');

    // Update state
    updateState();

    // Render UI
    renderCartItems();
    renderPrices();

    // Setup event listeners
    const applyPromoBtn = document.getElementById('apply-promo');
    if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', applyPromoCode);
    }

    const placeOrderBtn = document.getElementById('place-order');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', placeOrder);
    }

    // Prevent form submission
    const form = document.getElementById('checkout-form');
    if (form) {
        form.addEventListener('submit', (e) => e.preventDefault());
    }

    // Initialize features
    initPaymentToggle();
    formatCardNumber();
    formatExpiryDate();
    initRealTimeValidation();
    updateCartBadge();

    console.log('✅ Checkout page ready');
}

// Start on DOM ready
document.addEventListener('DOMContentLoaded', init);