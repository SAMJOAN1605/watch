/* ============================================
   ORDER SUCCESS & RECEIPT PAGE JAVASCRIPT
   File: receipt.js
   ============================================ */

// Format date to readable format
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-IN', options);
}

// Format date for delivery (date only)
function formatDeliveryDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric'
    };
    return date.toLocaleDateString('en-IN', options);
}

// Get payment method display name
function getPaymentMethodName(method) {
    const methods = {
        'cod': 'Cash on Delivery',
        'card': 'Credit/Debit Card',
        'upi': 'GooglePay',
        'netbanking': 'Net Banking'
    };
    return methods[method] || method;
}

// Load order details
function loadOrderDetails() {
    // Get order from localStorage
    const orderData = localStorage.getItem('lastOrder');
    
    if (!orderData) {
        console.error('No order found');
        alert('No order information found. Redirecting to shop...');
        window.location.href = 'shop.html';
        return;
    }
    
    const order = JSON.parse(orderData);
    console.log('Loading order:', order);
    
    // Populate success card info
    document.getElementById('order-number').textContent = order.orderNumber;
    document.getElementById('order-date').textContent = formatDate(order.orderDate);
    document.getElementById('delivery-date').textContent = formatDeliveryDate(order.estimatedDelivery);
    
    // Populate receipt header
    document.getElementById('receipt-order-number').textContent = `Order #${order.orderNumber}`;
    
    // Populate customer information
    const fullName = `${order.customer.firstName} ${order.customer.lastName}`;
    document.getElementById('customer-name').textContent = fullName;
    document.getElementById('customer-email').textContent = order.customer.email;
    document.getElementById('customer-phone').textContent = order.customer.phone;
    
    // Populate shipping address
    const addressLines = [
        order.shipping.address,
        order.shipping.apartment ? order.shipping.apartment : null,
        `${order.shipping.city}, ${order.shipping.state}`,
        `${order.shipping.zipCode}, ${order.shipping.country}`
    ].filter(Boolean); // Remove null/empty values
    
    document.getElementById('shipping-address').innerHTML = addressLines.join('<br>');
    
    // Populate order items
    const itemsContainer = document.getElementById('receipt-items');
    if (order.items && order.items.length > 0) {
        itemsContainer.innerHTML = order.items.map(item => `
            <div class="receipt-item">
                <div class="receipt-item-info">
                    <h5>${item.name}</h5>
                    <p>${item.description || 'Premium watch'}</p>
                </div>
                <div class="receipt-item-price">
                    <div class="item-price">₹${item.price.toLocaleString('en-IN')}</div>
                    <div class="item-qty">Qty: ${item.quantity}</div>
                </div>
            </div>
        `).join('');
    }
    
    // Populate payment summary
    document.getElementById('receipt-subtotal').textContent = 
        '₹' + order.pricing.subtotal.toLocaleString('en-IN');
    
    if (order.pricing.discount > 0) {
        document.getElementById('discount-row').style.display = 'flex';
        document.getElementById('receipt-discount').textContent = 
            '-₹' + order.pricing.discount.toLocaleString('en-IN');
    }
    
    document.getElementById('receipt-total').textContent = 
        '₹' + order.pricing.total.toLocaleString('en-IN');
    
    document.getElementById('payment-method').textContent = 
        getPaymentMethodName(order.payment.method);
    
    document.getElementById('payment-status').textContent = order.payment.status;
    
    // Populate order notes if available
    if (order.notes && order.notes.trim()) {
        document.getElementById('notes-section').style.display = 'block';
        document.getElementById('order-notes').textContent = order.notes;
    }
    
    // Set print date
    document.getElementById('print-date').textContent = formatDate(new Date().toISOString());
}

// Download receipt as PDF (simplified version)
function downloadReceipt() {
    // For a real implementation, you would use a library like jsPDF or html2pdf
    // This is a simplified version that triggers print dialog
    alert('Receipt download feature: Click OK then use Print dialog\'s "Save as PDF" option.');
    window.print();
}

// Send order confirmation email (placeholder)
function sendConfirmationEmail() {
    const orderData = JSON.parse(localStorage.getItem('lastOrder'));
    
    if (!orderData) {
        alert('No order information found');
        return;
    }
    
    // In a real implementation, this would call your backend API
    console.log('Sending confirmation email to:', orderData.customer.email);
    
    // Simulate email sending
    alert(`Order confirmation will be sent to ${orderData.customer.email}`);
}

// Clear old orders (keep only last 10)
function cleanupOrderHistory() {
    const orderHistory = JSON.parse(localStorage.getItem('orderHistory') || '[]');
    
    if (orderHistory.length > 10) {
        const recentOrders = orderHistory.slice(-10);
        localStorage.setItem('orderHistory', JSON.stringify(recentOrders));
        console.log('Cleaned up order history');
    }
}

// Track order (placeholder)
function trackOrder() {
    const orderData = JSON.parse(localStorage.getItem('lastOrder'));
    
    if (!orderData) {
        alert('No order information found');
        return;
    }
    
    alert(`Tracking order ${orderData.orderNumber}. This feature is coming soon!`);
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('📦 Order success page initialized');
    
    // Load order details
    loadOrderDetails();
    
    // Cleanup old orders
    cleanupOrderHistory();
    
    // Add animation classes
    const successCard = document.querySelector('.success-card');
    if (successCard) {
        setTimeout(() => {
            successCard.classList.add('loaded');
        }, 100);
    }
    
    // Optional: Send confirmation email automatically
    // sendConfirmationEmail();
    
    console.log('✅ Receipt page ready');
});

// Prevent accidental page refresh
window.addEventListener('beforeunload', function(e) {
    // Only warn if order is very recent (within 1 minute)
    const orderData = localStorage.getItem('lastOrder');
    if (orderData) {
        const order = JSON.parse(orderData);
        const orderTime = new Date(order.orderDate).getTime();
        const now = Date.now();
        const timeDiff = now - orderTime;
        
        if (timeDiff < 60000) { // Less than 1 minute
            e.preventDefault();
            e.returnValue = 'Are you sure you want to leave? Make sure to save your order details.';
            return e.returnValue;
        }
    }
});

// Export functions for use in HTML
window.downloadReceipt = downloadReceipt;
window.trackOrder = trackOrder;
window.sendConfirmationEmail = sendConfirmationEmail;