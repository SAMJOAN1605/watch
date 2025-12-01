// ======================================================
// WAYNES CART MANAGEMENT SYSTEM - COMPLETE VERSION
// Handles all cart functionality for your watch website
// ======================================================

// Load cart from localStorage or initialize empty array
let cart = JSON.parse(localStorage.getItem('waynesCart')) || [];

// ======================================================
// CORE CART FUNCTIONS
// ======================================================

/**
 * Add product to cart
 * @param {Object} product - Product object with id, name, price, image, etc.
 */
function addToCart(product) {
    if (!product?.id) {
        console.error("❌ Invalid product:", product);
        showNotification('Error adding product to cart', 'error');
        return;
    }

    // Check if product already exists in cart
    const existing = cart.find(item => item.id === product.id);
    
    if (existing) {
        // Increase quantity if already in cart
        existing.quantity += 1;
        showNotification(`${product.name} quantity updated to ${existing.quantity}!`);
    } else {
        // Add new product to cart
        cart.push({ ...product, quantity: 1 });
        showNotification(`${product.name} added to cart!`);
    }
    
    // Save and update UI
    saveCart();
    updateCartBadge();
    pulseCartIcon();
    
    console.log('✅ Product added. Cart now has:', cart.length, 'unique items');
}

/**
 * Remove product from cart
 * @param {String} productId - Product ID to remove
 */
function removeFromCart(productId) {
    const removed = cart.find(item => item.id === productId);
    cart = cart.filter(item => item.id !== productId);
    
    saveCart();
    updateCartBadge();
    renderCart();
    
    if (removed) {
        showNotification(`${removed.name} removed from cart`);
    }
}

/**
 * Update product quantity in cart
 * @param {String} productId - Product ID
 * @param {Number} newQuantity - New quantity value
 */
function updateQuantity(productId, newQuantity) {
    const product = cart.find(item => item.id === productId);
    
    if (product) {
        // Ensure quantity is between 1 and 99
        const qty = Math.max(1, Math.min(99, parseInt(newQuantity) || 1));
        product.quantity = qty;
        
        saveCart();
        renderCart();
        updateCartBadge();
    }
}

/**
 * Clear entire cart
 */
function clearCart() {
    if (cart.length === 0) {
        showNotification('Cart is already empty!', 'error');
        return;
    }
    
    if (confirm('Are you sure you want to clear your entire cart?')) {
        cart = [];
        saveCart();
        updateCartBadge();
        renderCart();
        showNotification('Cart cleared successfully!');
    }
}

/**
 * Save cart to localStorage
 */
function saveCart() {
    try {
        localStorage.setItem('waynesCart', JSON.stringify(cart));
    } catch (error) {
        console.error('Error saving cart:', error);
        showNotification('Error saving cart', 'error');
    }
}

/**
 * Calculate total cart amount
 * @returns {Number} Total amount
 */
function calculateTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Get total items count in cart
 * @returns {Number} Total quantity of all items
 */
function getTotalItems() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
}

// ======================================================
// CART BADGE & ICON EFFECTS
// ======================================================

/**
 * Update cart badge with current item count
 */
function updateCartBadge() {
    const cartLink = document.querySelector('a[href="cart.html"]');
    if (!cartLink) return;
    
    let badge = cartLink.querySelector('.cart-badge');
    const totalItems = getTotalItems();
    
    if (totalItems > 0) {
        // Create badge if it doesn't exist
        if (!badge) {
            badge = document.createElement('span');
            badge.className = 'cart-badge';
            badge.id = 'cart-count';
            cartLink.style.position = 'relative';
            cartLink.appendChild(badge);
        }
        
        badge.textContent = totalItems;
        badge.style.display = 'inline-block';
        
        // Animate badge
        badge.style.animation = 'none';
        setTimeout(() => {
            badge.style.animation = 'badge-pop 0.3s ease';
        }, 10);
    } else if (badge) {
        // Hide badge if cart is empty
        badge.style.display = 'none';
    }
}

/**
 * Pulse animation for cart icon
 */
function pulseCartIcon() {
    const icon = document.querySelector('a[href="cart.html"] i');
    if (icon) {
        icon.classList.add('cart-pulse');
        setTimeout(() => icon.classList.remove('cart-pulse'), 300);
    }
}

// ======================================================
// RENDER CART PAGE
// ======================================================

/**
 * Render all cart items on the cart page
 */
function renderCart() {
    const cartTable = document.getElementById('cart-items');
    if (!cartTable) return; // Not on cart page
    
    // Get cart page elements
    const emptyCart = document.getElementById('empty-cart');
    const cartTableWrapper = document.getElementById('cart-table-wrapper');
    const cartSummaryWrapper = document.getElementById('cart-summary-wrapper');
    const cartActions = document.getElementById('cart-actions');
    const cartTotal = document.getElementById('cart-total');
    const cartSubtotal = document.getElementById('cart-subtotal');
    
    // Clear existing items
    cartTable.innerHTML = '';
    
    // Check if cart is empty
    if (cart.length === 0) {
        // Show empty cart message
        if (emptyCart) emptyCart.style.display = 'block';
        if (cartTableWrapper) cartTableWrapper.style.display = 'none';
        if (cartSummaryWrapper) cartSummaryWrapper.style.display = 'none';
        if (cartActions) cartActions.style.display = 'none';
        return;
    }
    
    // Hide empty cart message and show cart elements
    if (emptyCart) emptyCart.style.display = 'none';
    if (cartTableWrapper) cartTableWrapper.style.display = 'block';
    if (cartSummaryWrapper) cartSummaryWrapper.style.display = 'flex';
    if (cartActions) cartActions.style.display = 'flex';
    
    // Render each cart item
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>
                <img src="${item.image}" 
                     alt="${item.name}" 
                     class="table-img" 
                     onerror="this.src='img/watch.jpg'">
            </td>
            <td>
                <h3 class="table-title">${item.name}</h3>
                <p class="table-description">${item.description || item.brand || 'Waynes Watch'}</p>
            </td>
            <td>
                <span class="table-price">₹${item.price.toLocaleString("en-IN")}</span>
            </td>
            <td>
                <input type="number" 
                       min="1" 
                       max="99"
                       value="${item.quantity}" 
                       class="quantity" 
                       data-product-id="${item.id}">
            </td>
            <td>
                <span class="table-subtotal">₹${subtotal.toLocaleString('en-IN')}</span>
            </td>
            <td>
                <i class="bi bi-trash3 table-trash" 
                   data-product-id="${item.id}" 
                   title="Remove item"
                   style="cursor:pointer;"></i>
            </td>
        `;
        
        cartTable.appendChild(row);
    });
    
    // Update cart totals
    const total = calculateTotal();
    if (cartTotal) cartTotal.textContent = `₹${total.toLocaleString('en-IN')}`;
    if (cartSubtotal) cartSubtotal.textContent = `₹${total.toLocaleString('en-IN')}`;
    
    // Attach event listeners to cart elements
    attachCartEventListeners();
}

// ======================================================
// CART PAGE EVENT LISTENERS
// ======================================================

/**
 * Attach event listeners to cart page interactive elements
 */
function attachCartEventListeners() {
    // Quantity input change events
    document.querySelectorAll('.quantity').forEach(input => {
        // Handle quantity change
        input.addEventListener('change', (e) => {
            const id = e.target.dataset.productId;
            const value = e.target.value;
            updateQuantity(id, value);
        });
        
        // Prevent non-numeric input
        input.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
        });
        
        // Handle blur (when user leaves input)
        input.addEventListener('blur', (e) => {
            if (e.target.value === '' || parseInt(e.target.value) < 1) {
                e.target.value = 1;
                updateQuantity(e.target.dataset.productId, 1);
            }
        });
    });
    
    // Remove button click events
    document.querySelectorAll('.table-trash').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.dataset.productId;
            const item = cart.find(item => item.id === id);
            
            if (item && confirm(`Remove "${item.name}" from cart?`)) {
                removeFromCart(id);
            }
        });
    });
}

// ======================================================
// NOTIFICATION SYSTEM
// ======================================================

/**
 * Show notification toast message
 * @param {String} message - Message to display
 * @param {String} type - 'success' or 'error'
 */
function showNotification(message, type = 'success') {
    // Remove existing notification if any
    const existing = document.querySelector('.cart-notification');
    if (existing) existing.remove();
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `cart-notification ${type}`;
    notification.innerHTML = `
        <i class="bi bi-${type === 'success' ? 'check-circle-fill' : 'exclamation-circle-fill'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Trigger show animation
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Auto hide after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ======================================================
// PRODUCT EXTRACTION FROM SHOP PAGE
// ======================================================

/**
 * Extract product data from product card element
 * @param {HTMLElement} card - The .pro card element
 * @returns {Object|null} Product object or null
 */
function extractProductData(card) {
    if (!card) return null;
    
    try {
        // Extract product information from card
        const name = card.querySelector('h5')?.textContent.trim() || 'Unknown Product';
        const priceText = card.querySelector('h4')?.textContent || '₹0';
        const price = parseInt(priceText.replace(/[₹,\s]/g, '')) || 0;
        const image = card.querySelector('img')?.src || 'img/watch.jpg';
        const brand = card.querySelector('.des span')?.textContent.trim() || 'Waynes';
        
        // Create unique ID from name and price
        const id = `${name.toLowerCase().replace(/\s+/g, '-')}-${price}`;
        
        return {
            id,
            name,
            price,
            image,
            brand,
            description: `${brand} ${name}`
        };
    } catch (error) {
        console.error('Error extracting product data:', error);
        return null;
    }
}

/**
 * Get product data from detail page
 * @returns {Object|null} Product object or null
 */
function getProductFromDetailPage() {
    try {
        const title = document.querySelector('.details-title')?.textContent.trim();
        const priceText = document.querySelector('.new-price')?.textContent || '';
        const price = parseInt(priceText.replace(/[₹,\s]/g, '')) || 0;
        
        if (!title || !price) return null;
        
        return {
            id: `${title.toLowerCase().replace(/\s+/g, '-')}-${price}`,
            name: title,
            price,
            image: document.querySelector('.single-pro-image img')?.src || 'img/watch.jpg',
            brand: document.querySelector('.details-brand span')?.textContent.trim() || 'Waynes',
            description: document.querySelector('.short')?.textContent.trim() || title
        };
    } catch (error) {
        console.error('Error getting product from detail page:', error);
        return null;
    }
}

// ======================================================
// ATTACH ADD TO CART BUTTONS
// ======================================================

/**
 * Attach click handlers to all "Add to Cart" buttons
 */
function attachAddToCartButtons() {
    // Handle product cards with cart icon (.Cart)
    document.querySelectorAll('.pro').forEach((card) => {
        const cartIcon = card.querySelector('.Cart');
        if (!cartIcon) return;
        
        // Clone node to remove any existing listeners
        const newIcon = cartIcon.cloneNode(true);
        cartIcon.parentNode.replaceChild(newIcon, cartIcon);
        
        // Add click event listener
        newIcon.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const product = extractProductData(card);
            if (product) {
                addToCart(product);
            } else {
                showNotification('Error adding product to cart', 'error');
            }
        });
        
        newIcon.style.cursor = 'pointer';
    });
    
    // Handle detail page "Add to Cart" buttons
    document.querySelectorAll('.add-to-cart-btn, .details-action-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            
            const product = getProductFromDetailPage();
            if (product) {
                addToCart(product);
            } else {
                showNotification('Error adding product to cart', 'error');
            }
        });
    });
    
    console.log('✅ Add to cart buttons attached');
}

// ======================================================
// CHECKOUT HANDLER
// ======================================================

/**
 * Handle checkout button click
 */
function handleCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    const totalItems = getTotalItems();
    const totalPrice = calculateTotal();
    
    // Show checkout summary
    const message = `Proceeding to Checkout\n\n` +
                   `Total Items: ${totalItems}\n` +
                   `Total Amount: ₹${totalPrice.toLocaleString('en-IN')}\n\n` +
                   `Checkout page coming soon!`;
 
    
    // In production, redirect to checkout page:
    // window.location.href = 'checkout.html';
}

// ======================================================
// SEARCH FUNCTIONALITY (Optional)
// ======================================================

/**
 * Filter products based on search input
 */
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase().trim();
        const products = document.querySelectorAll('.pro');
        
        products.forEach(product => {
            const name = product.querySelector('h5')?.textContent.toLowerCase() || '';
            const brand = product.querySelector('.des span')?.textContent.toLowerCase() || '';
            
            if (name.includes(searchTerm) || brand.includes(searchTerm)) {
                product.style.display = 'block';
            } else {
                product.style.display = 'none';
            }
        });
    });
}

// ======================================================
// INITIALIZATION
// ======================================================

/**
 * Initialize cart system when page loads
 */
function initializeCart() {
    console.log('🚀 Initializing Waynes Cart System...');
    
    // Update cart badge on all pages
    updateCartBadge();
    
    // If on cart page, render the cart
    if (document.getElementById('cart-items')) {
        console.log('📄 Cart page detected, rendering cart...');
        renderCart();
    }
    
    // Attach add to cart buttons with slight delay for dynamic content
    setTimeout(attachAddToCartButtons, 100);
    
    // Setup search functionality
    setupSearch();
    
    // Clear cart button
    const clearBtn = document.getElementById('clear-cart');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearCart);
    }
    
    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
    
    // Newsletter form (if exists)
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = e.target.querySelector('input[type="email"]')?.value;
            if (email) {
                showNotification(`Thank you for subscribing with ${email}!`);
                e.target.reset();
            }
        });
    }
    
    console.log('✅ Cart system initialized successfully!');
    console.log('📦 Current cart has', cart.length, 'unique products');
    console.log('🔢 Total items:', getTotalItems());
}

// Run initialization when DOM is ready
document.addEventListener('DOMContentLoaded', initializeCart);

// ======================================================
// EXPORT GLOBAL METHODS (for external access)
// ======================================================

window.cartManager = {
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    updateQuantity: updateQuantity,
    getCart: () => cart,
    getTotal: calculateTotal,
    getTotalItems: getTotalItems,
    refresh: attachAddToCartButtons,
    renderCart: renderCart
};

// Also expose main function directly
window.addToCart = addToCart;

console.log('✅ Waynes Cart Manager Loaded Successfully');