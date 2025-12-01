/* ============================================
   INVOICE SCRIPT - invoice-script.js
   ============================================ */

// Utility Functions
const formatCurrency = (amount) => {
    return '₹' + amount.toLocaleString('en-IN');
};

const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-IN', options);
};

const getEstimatedDelivery = (orderDate, days = 7) => {
    const date = new Date(orderDate);
    date.setDate(date.getDate() + days);
    const startDate = new Date(date);
    startDate.setDate(startDate.getDate() - 2);
    const options = { month: 'long', day: 'numeric', year: 'numeric' };
    return `${startDate.toLocaleDateString('en-IN', options)} - ${date.toLocaleDateString('en-IN', options)}`;
};

const getPaymentMethod = (method) => {
    const methods = {
        'cod': 'Cash on Delivery',
        'card': 'Credit/Debit Card',
        'upi': 'UPI Payment',
        'netbanking': 'Net Banking'
    };
    return methods[method] || method;
};

// Get Order Data from localStorage
function getOrderData() {
    const order = localStorage.getItem('lastOrder');
    if (order) {
        return JSON.parse(order);
    }
    
    // Demo data if no order found
    return {
        orderId: 'ORD-' + Date.now(),
        customer: {
            firstName: 'John',
            lastName: 'Doe',
            email: '[email protected]',
            phone: '+91 98765 43210'
        },
        shipping: {
            address: '123 Main Street',
            apartment: 'Apt 4B',
            city: 'Chennai',
            state: 'Tamil Nadu',
            zipCode: '600001',
            country: 'India'
        },
        payment: 'cod',
        items: [
            {
                id: 'watch-1',
                name: 'Blaze Series 10',
                price: 5000,
                quantity: 1,
                description: 'Premium smartwatch'
            }
        ],
        subtotal: 5000,
        discount: 0,
        total: 5000,
        orderDate: new Date().toISOString()
    };
}

// Calculate Tax (GST 18%)
function calculateTax(subtotal, discount = 0) {
    const taxableAmount = subtotal - discount;
    return Math.round(taxableAmount * 0.18);
}

// Populate Invoice with Order Data
function populateInvoice() {
    const order = getOrderData();
    
    // Generate Invoice Number
    const invoiceNumber = 'INV-' + order.orderId.replace('ORD-', '');
    
    // Header Information
    document.getElementById('invoice-number').textContent = invoiceNumber;
    document.getElementById('invoice-date').textContent = 'Date: ' + formatDate(order.orderDate);
    
    // Customer Information
    document.getElementById('customer-name').textContent = 
        `${order.customer.firstName} ${order.customer.lastName}`;
    document.getElementById('customer-email').textContent = order.customer.email;
    document.getElementById('customer-phone').textContent = order.customer.phone;
    
    // Shipping Information
    const apartment = order.shipping.apartment ? ', ' + order.shipping.apartment : '';
    document.getElementById('ship-address').textContent = 
        order.shipping.address + apartment;
    document.getElementById('ship-city').textContent = 
        `${order.shipping.city}, ${order.shipping.state} ${order.shipping.zipCode}`;
    document.getElementById('ship-country').textContent = order.shipping.country;
    
    // Payment Status
    const statusBadge = document.getElementById('payment-status');
    if (order.payment === 'cod') {
        statusBadge.textContent = 'UNPAID';
        statusBadge.style.background = '#ff9800';
    } else {
        statusBadge.textContent = 'PAID';
        statusBadge.style.background = '#0abf30';
    }
    
    // Populate Items Table
    const itemsContainer = document.getElementById('invoice-items');
    itemsContainer.innerHTML = '';
    
    order.items.forEach(item => {
        const itemTotal = item.price * item.quantity;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td data-label="Item">${item.name}</td>
            <td data-label="Description">${item.description || 'Premium Watch'}</td>
            <td data-label="Qty">${item.quantity}</td>
            <td data-label="Price">${formatCurrency(item.price)}</td>
            <td data-label="Total">${formatCurrency(itemTotal)}</td>
        `;
        itemsContainer.appendChild(row);
    });
    
    // Calculate Totals
    const tax = calculateTax(order.subtotal, order.discount);
    const finalTotal = order.subtotal - order.discount + tax;
    
    // Populate Summary
    document.getElementById('subtotal-amount').textContent = formatCurrency(order.subtotal);
    document.getElementById('tax-amount').textContent = formatCurrency(tax);
    document.getElementById('total-amount').textContent = formatCurrency(finalTotal);
    
    // Show discount row if discount exists
    if (order.discount > 0) {
        document.getElementById('discount-row').style.display = 'flex';
        document.getElementById('discount-amount').textContent = '-' + formatCurrency(order.discount);
    }
    
    // Payment Method
    document.getElementById('payment-method-text').textContent = getPaymentMethod(order.payment);
    
    // Order Information
    document.getElementById('order-id').textContent = order.orderId;
    document.getElementById('order-date').textContent = formatDate(order.orderDate);
    document.getElementById('delivery-date').textContent = getEstimatedDelivery(order.orderDate);
}

// Download as PDF (Simple version using print)
function downloadPDF() {
    // Update page title for PDF
    const originalTitle = document.title;
    const order = getOrderData();
    document.title = `Invoice-${order.orderId}`;
    
    // Trigger print dialog
    window.print();
    
    // Restore original title
    setTimeout(() => {
        document.title = originalTitle;
    }, 100);
}

// Initialize Invoice on Page Load
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 Invoice Page Loaded');
    populateInvoice();
});

// Handle print event
window.addEventListener('beforeprint', () => {
    console.log('🖨️ Printing invoice...');
});

window.addEventListener('afterprint', () => {
    console.log('✅ Print completed');
});