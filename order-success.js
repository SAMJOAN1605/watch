/* ============================================
   ORDER SUCCESS PAGE - OPTIMIZED WITH EMAIL
   File: order-success.js
   ============================================ */

// Configuration
const CONFIG = {
  DELIVERY_DAYS: 7,
  DEMO_MODE: true,
  STORAGE_KEY: 'waynesOrders',
  EMAIL_SERVICE: {
    SERVICE_ID: '',
    TEMPLATE_ID: '',
    PUBLIC_KEY: ''
  }
  ,
  SMS_WEBHOOK: '' // Optional: server endpoint to send SMS (POST { phone, message, orderId })
  ,
  // If you want the client to call the webhook directly (easier for testing) you may set
  // SMS_CLIENT_SECRET here — but be aware embedding a secret in client-side JS is visible to anyone.
  // Recommended: use server-side logic to trigger SMS to avoid exposing secrets in the browser.
  SMS_CLIENT_SECRET: ''
};

// Utility Functions
const utils = {
  formatDate: (dateString) => {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-IN', options);
  },
  
  getEstimatedDelivery: (orderDate, days = CONFIG.DELIVERY_DAYS) => {
    const date = new Date(orderDate);
    date.setDate(date.getDate() + days);
    const startDate = new Date(date);
    startDate.setDate(startDate.getDate() - 2);
    const options = { month: 'long', day: 'numeric', year: 'numeric' };
    return `${startDate.toLocaleDateString('en-IN', options)} - ${date.toLocaleDateString('en-IN', options)}`;
  },
  
  getPaymentMethod: (method) => {
    const methods = {
      'cod': 'Cash on Delivery',
      'card': 'Credit/Debit Card',
      'upi': 'UPI (GooglePay)',
      'netbanking': 'Net Banking'
    };
    return methods[method] || method;
  },
  
  formatCurrency: (amount) => {
    return '₹' + amount.toLocaleString('en-IN');
  },
  
  updateElement: (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  },
  
  updateHTML: (id, html) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }
};

// Email Service - Mobile-Optimized HTML Generator
const emailService = {
  generateEmailHTML: (order) => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Receipt - ${order.orderId}</title>
  <style>
    body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background: #f5f5f5; }
    .wrapper { width: 100%; background: #f5f5f5; padding: 20px 0; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #000 0%, #333 100%); color: #ffffff; padding: 30px 20px; text-align: center; }
    .logo { font-size: 28px; font-weight: bold; letter-spacing: 2px; margin-bottom: 10px; }
    .header-subtitle { font-size: 14px; opacity: 0.9; }
    .success-badge { background: #0abf30; color: white; padding: 15px; text-align: center; font-size: 18px; font-weight: bold; }
    .content { padding: 30px 20px; }
    .title { font-size: 24px; font-weight: bold; margin: 0 0 10px 0; text-align: center; color: #000; }
    .subtitle { text-align: center; color: #666; margin-bottom: 30px; font-size: 14px; }
    .order-info-box { background: #f9f9f9; border-radius: 8px; padding: 20px; margin: 20px 0; border: 1px solid #eee; }
    .info-row { display: table; width: 100%; padding: 12px 0; border-bottom: 1px solid #eee; }
    .info-row:last-child { border-bottom: none; }
    .info-label { display: table-cell; color: #666; font-size: 14px; width: 40%; }
    .info-value { display: table-cell; font-weight: bold; color: #000; text-align: right; font-size: 14px; }
    .section-title { font-size: 18px; font-weight: bold; margin: 30px 0 15px 0; color: #000; border-bottom: 2px solid #0abf30; padding-bottom: 10px; }
    .item-card { background: #fafafa; border: 1px solid #eee; border-radius: 8px; padding: 15px; margin: 10px 0; }
    .item-name { font-weight: bold; font-size: 16px; color: #000; margin-bottom: 5px; }
    .item-desc { color: #666; font-size: 13px; margin-bottom: 8px; }
    .item-footer { display: table; width: 100%; }
    .item-qty { display: table-cell; color: #666; font-size: 14px; }
    .item-price { display: table-cell; text-align: right; font-weight: bold; color: #000; font-size: 16px; }
    .summary-box { background: #f0f0f0; border-radius: 8px; padding: 20px; margin: 20px 0; }
    .summary-row { display: table; width: 100%; padding: 8px 0; }
    .summary-label { display: table-cell; font-size: 14px; color: #666; }
    .summary-value { display: table-cell; text-align: right; font-size: 14px; color: #000; }
    .total-row { border-top: 2px solid #ddd; padding-top: 15px !important; margin-top: 10px; }
    .total-row .summary-label { font-size: 18px; font-weight: bold; color: #000; }
    .total-row .summary-value { font-size: 22px; font-weight: bold; color: #f00; }
    .address-box { background: #f9f9f9; border-left: 3px solid #0abf30; padding: 15px; border-radius: 4px; }
    .address-box p { margin: 5px 0; line-height: 1.6; color: #333; }
    .cta-button { display: block; width: 100%; max-width: 300px; margin: 30px auto; padding: 15px 30px; background: #0abf30; color: white; text-align: center; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; }
    .footer { background: #f5f5f5; padding: 30px 20px; text-align: center; border-top: 1px solid #ddd; }
    .footer-text { color: #666; font-size: 12px; margin: 10px 0; }
    @media only screen and (max-width: 600px) {
      .wrapper { padding: 10px 0; }
      .content { padding: 20px 15px; }
      .header { padding: 20px 15px; }
      .logo { font-size: 24px; }
      .title { font-size: 20px; }
      .order-info-box { padding: 15px; }
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="logo">WAYNES</div>
        <div class="header-subtitle">Premium Timepieces</div>
      </div>
      <div class="success-badge">✓ Order Confirmed</div>
      <div class="content">
        <h1 class="title">Thank You for Your Order!</h1>
        <p class="subtitle">We've received your order and will process it shortly.</p>
        <div class="order-info-box">
          <div class="info-row">
            <span class="info-label">Order Number</span>
            <span class="info-value">${order.orderId}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Order Date</span>
            <span class="info-value">${new Date(order.orderDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Payment Method</span>
            <span class="info-value">${utils.getPaymentMethod(order.payment)}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Estimated Delivery</span>
            <span class="info-value">${utils.getEstimatedDelivery(order.orderDate)}</span>
          </div>
        </div>
        <h2 class="section-title">📦 Order Items</h2>
        ${order.items.map(item => `
          <div class="item-card">
            <div class="item-name">${item.name}</div>
            <div class="item-desc">${item.description || 'Premium Watch'}</div>
            <div class="item-footer">
              <span class="item-qty">Quantity: ${item.quantity}</span>
              <span class="item-price">${utils.formatCurrency(item.price)}</span>
            </div>
          </div>
        `).join('')}
        <div class="summary-box">
          <div class="summary-row">
            <span class="summary-label">Subtotal</span>
            <span class="summary-value">${utils.formatCurrency(order.subtotal)}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Shipping</span>
            <span class="summary-value" style="color: #0abf30;">FREE</span>
          </div>
          ${order.discount > 0 ? `
          <div class="summary-row">
            <span class="summary-label">Discount</span>
            <span class="summary-value" style="color: #0abf30;">-${utils.formatCurrency(order.discount)}</span>
          </div>
          ` : ''}
          <div class="summary-row total-row">
            <span class="summary-label">Total</span>
            <span class="summary-value">${utils.formatCurrency(order.total)}</span>
          </div>
        </div>
        <h2 class="section-title">🚚 Shipping Address</h2>
        <div class="address-box">
          <p><strong>${order.customer.firstName} ${order.customer.lastName}</strong></p>
          <p>${order.shipping.address}${order.shipping.apartment ? ', ' + order.shipping.apartment : ''}</p>
          <p>${order.shipping.city}, ${order.shipping.state} ${order.shipping.zipCode}</p>
          <p>${order.shipping.country}</p>
          <p>Phone: ${order.customer.phone}</p>
        </div>
      </div>
      <div class="footer">
        <p class="footer-text"><strong>Need Help?</strong></p>
        <p class="footer-text">Contact us at [email protected]</p>
        <p class="footer-text">© 2025 Waynes. All rights reserved.</p>
      </div>
    </div>
  </div>
</body>
</html>
    `;
  },

  sendEmail: async (order) => {
    if (!window.emailjs) {
      console.error('EmailJS not loaded');
      return { success: false, error: 'EmailJS not loaded' };
    }

    try {
      emailjs.init(CONFIG.EMAIL_SERVICE.PUBLIC_KEY);

      const templateParams = {
        to_email: order.customer.email,
        to_name: `${order.customer.firstName} ${order.customer.lastName}`,
        from_name: 'Waynes',
        subject: `Order Confirmation - ${order.orderId}`,
        order_id: order.orderId,
        order_date: utils.formatDate(order.orderDate),
        total: utils.formatCurrency(order.total),
        message_html: emailService.generateEmailHTML(order)
      };

      const response = await emailjs.send(
        CONFIG.EMAIL_SERVICE.SERVICE_ID,
        CONFIG.EMAIL_SERVICE.TEMPLATE_ID,
        templateParams
      );

      console.log('✅ Email sent successfully:', response);
      return { success: true, response };
    } catch (error) {
      console.error('❌ Email send failed:', error);
      return { success: false, error };
    }
  }
  ,
  // Optional: send simple SMS via a custom webhook (server-side required)
  sendSMS: async (order) => {
    if (!CONFIG.SMS_WEBHOOK) return { success: false, error: 'SMS_WEBHOOK not configured' };
    try {
      const msg = `Your Waynes order ${order.orderId} is confirmed. Total: ${utils.formatCurrency(order.total)}.`;
      const headers = { 'Content-Type': 'application/json' };
      if (CONFIG.SMS_CLIENT_SECRET) headers['x-webhook-secret'] = CONFIG.SMS_CLIENT_SECRET;

      const resp = await fetch(CONFIG.SMS_WEBHOOK, {
        method: 'POST',
        headers,
        body: JSON.stringify({ phone: order.customer.phone, message: msg, orderId: order.orderId })
      });
      if (!resp.ok) throw new Error('SMS service responded ' + resp.status);
      return { success: true };
    } catch (err) {
      console.error('SMS send error', err);
      return { success: false, error: err };
    }
  }
};

// Data Management
const orderData = {
  getOrder: () => {
    const order = localStorage.getItem('lastOrder');
    if (order) {
      return JSON.parse(order);
    }
    if (CONFIG.DEMO_MODE) {
      return orderData.getDemoOrder();
    }
    return null;
  },

  getDemoOrder: () => ({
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
        image: 'img/watch.jpg',
        quantity: 1,
        description: 'Premium smartwatch with advanced features'
      }
    ],
    subtotal: 5000,
    discount: 0,
    total: 5000,
    orderDate: new Date().toISOString()
  }),

  clearOrder: () => {
    localStorage.removeItem('lastOrder');
  },

  saveToTrackingSystem: (order) => {
    const orders = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY) || '[]');
    const exists = orders.find(o => o.orderId === order.orderId);
    if (!exists) {
      orders.push(order);
      localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(orders));
      console.log('✅ Order saved to tracking system');
    }
  }
};

// UI Rendering Functions
const render = {
  orderHeader: (order) => {
    utils.updateElement('order-number', order.orderId);
    utils.updateElement('order-date', utils.formatDate(order.orderDate));
    utils.updateElement('order-total', utils.formatCurrency(order.total));
    utils.updateElement('delivery-date', utils.getEstimatedDelivery(order.orderDate));
  },

  orderItems: (items) => {
    if (!items || items.length === 0) {
      utils.updateHTML('order-items', '<p style="text-align: center; color: #999;">No items found</p>');
      return;
    }

    const itemsHTML = items.map(item => `
      <div class="order-item">
        <img src="${item.image}" alt="${item.name}" onerror="this.src='img/watch.jpg'">
        <div class="order-item-details">
          <h4>${item.name}</h4>
          <p>${item.description || 'Premium watch'}</p>
        </div>
        <div class="order-item-price">
          <div class="price">${utils.formatCurrency(item.price)}</div>
          <div class="quantity">Qty: ${item.quantity}</div>
        </div>
      </div>
    `).join('');

    utils.updateHTML('order-items', itemsHTML);
  },

  shippingDetails: (order) => {
    const { customer, shipping } = order;
    const html = `
      <div class="detail-item">
        <label>Full Name</label>
        <span>${customer.firstName} ${customer.lastName}</span>
      </div>
      <div class="detail-item">
        <label>Phone</label>
        <span>${customer.phone}</span>
      </div>
      <div class="detail-item">
        <label>Email</label>
        <span>${customer.email}</span>
      </div>
      <div class="detail-item">
        <label>Address</label>
        <span>${shipping.address}${shipping.apartment ? ', ' + shipping.apartment : ''}</span>
      </div>
      <div class="detail-item">
        <label>City</label>
        <span>${shipping.city}</span>
      </div>
      <div class="detail-item">
        <label>State</label>
        <span>${shipping.state}</span>
      </div>
      <div class="detail-item">
        <label>ZIP Code</label>
        <span>${shipping.zipCode}</span>
      </div>
      <div class="detail-item">
        <label>Country</label>
        <span>${shipping.country}</span>
      </div>
    `;
    utils.updateHTML('shipping-details', html);
  },

  paymentDetails: (order) => {
    const html = `
      <div class="detail-item">
        <label>Payment Method</label>
        <span>${utils.getPaymentMethod(order.payment)}</span>
      </div>
      <div class="detail-item">
        <label>Payment Status</label>
        <span class="payment-status success">Successful</span>
      </div>
      <div class="detail-item">
        <label>Subtotal</label>
        <span>${utils.formatCurrency(order.subtotal)}</span>
      </div>
      <div class="detail-item">
        <label>Shipping</label>
        <span style="color: #0abf30;">Free</span>
      </div>
      ${order.discount > 0 ? `
      <div class="detail-item">
        <label>Discount</label>
        <span style="color: #0abf30;">-${utils.formatCurrency(order.discount)}</span>
      </div>
      ` : ''}
      <div class="detail-item">
        <label>Total Paid</label>
        <span style="color: #f00; font-weight: 700; font-size: 1.2rem;">${utils.formatCurrency(order.total)}</span>
      </div>
    `;
    utils.updateHTML('payment-details', html);
  }
};

// Event Handlers
const handlers = {
  // trackOrder removed — the site no longer uses a separate tracker page

  printOrder: () => {
    window.print();
  },

  downloadInvoice: async () => {
    const order = orderData.getOrder();
    if (!order) return;

    const htmlContent = emailService.generateEmailHTML(order);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${order.orderId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showAlert('Success!', 'Invoice downloaded', 'success');
  },

  sendEmailReceipt: async () => {
    const order = orderData.getOrder();
    if (!order) {
      showAlert('Error', 'No order found', 'error');
      return;
    }

    const emailBtn = document.getElementById('email-confirmation-btn');
    if (emailBtn) {
      emailBtn.disabled = true;
      emailBtn.classList.add('loading');
      emailBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Sending...';
    }

    showAlert('Sending...', 'Please wait while we send your receipt', 'info');

    const result = await emailService.sendEmail(order);

    if (emailBtn) {
      emailBtn.disabled = false;
      emailBtn.classList.remove('loading');
      emailBtn.innerHTML = '<i class="bi bi-envelope-check"></i> Resend Confirmation';
    }

    if (result.success) {
      showAlert('Success!', `Receipt sent to ${order.customer.email}`, 'success');
    } else {
      showAlert('Error', 'Failed to send email. Please try again.', 'error');
    }
  },

  orderNotFound: () => {
    showAlert('No Order Found', 'Redirecting to shop...', 'error');
    setTimeout(() => {
      window.location.href = 'shop.html';
    }, 2000);
  }
};

// Alert System
function showAlert(title, message, type = 'success') {
  let alertBox = document.querySelector('.alert-box');
  
  if (!alertBox) {
    alertBox = document.createElement('div');
    alertBox.className = 'alert-box';
    document.body.appendChild(alertBox);
  }

  const iconClass = type === 'success' ? 'bi-check-circle-fill' :
                    type === 'error' ? 'bi-x-circle-fill' :
                    'bi-info-circle-fill';

  alertBox.innerHTML = `
    <div class="alert ${type}">
      <i class="bi ${iconClass}"></i>
      <span><strong>${title}</strong> ${message}</span>
    </div>
  `;

  alertBox.classList.add('show');

  setTimeout(() => {
    alertBox.classList.remove('show');
  }, 4000);
}

// Initialize Page
function initOrderSuccessPage() {
  console.log('🎉 Order Success Page Initializing...');

  const order = orderData.getOrder();

  if (!order) {
    console.warn('⚠️ No order found');
    handlers.orderNotFound();
    return;
  }

  console.log('✅ Order loaded:', order);

  orderData.saveToTrackingSystem(order);

  render.orderHeader(order);
  render.orderItems(order.items);
  render.shippingDetails(order);
  render.paymentDetails(order);

  // Previously attached a listener to #track-order-btn — removed with tracking feature

  const emailBtn = document.getElementById('email-confirmation-btn');
  if (emailBtn) {
    emailBtn.addEventListener('click', handlers.sendEmailReceipt);
  }

  const downloadBtn = document.getElementById('download-invoice-btn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', handlers.downloadInvoice);
  }

  console.log('✅ Order Success Page Initialized');

  // Automatically send confirmation email (if configured) and SMS (optional)
  (async () => {
    // auto-email if EmailJS keys are set
    const hasEmailConfig = CONFIG.EMAIL_SERVICE.SERVICE_ID && CONFIG.EMAIL_SERVICE.TEMPLATE_ID && CONFIG.EMAIL_SERVICE.PUBLIC_KEY;
    if (hasEmailConfig) {
      try {
        const result = await emailService.sendEmail(order);
        if (result && result.success) console.log('Auto confirmation email sent');
      } catch (e) { console.warn('Auto email failed', e); }
    } else {
      console.log('Email service not configured. To enable automatic emails, fill CONFIG.EMAIL_SERVICE in order-success.js');
    }

    // auto-SMS (requires server endpoint configured)
    if (CONFIG.SMS_WEBHOOK) {
      try {
        const res = await emailService.sendSMS(order);
        if (res && res.success) console.log('SMS confirmation sent');
      } catch (err) { console.warn('Auto SMS failed', err); }
    }

    // browser notification (best-effort). If permission not granted ask for it.
    try {
      if ('Notification' in window) {
        if (Notification.permission === 'granted') {
          new Notification('Waynes — Order Confirmed', { body: `Order ${order.orderId} confirmed — Total ${utils.formatCurrency(order.total)}` });
        } else if (Notification.permission !== 'denied') {
          Notification.requestPermission().then(p => {
            if (p === 'granted') {
              new Notification('Waynes — Order Confirmed', { body: `Order ${order.orderId} confirmed — Total ${utils.formatCurrency(order.total)}` });
            }
          });
        }
      }
    } catch (err) { console.warn('Notification error', err); }
  })();

  localStorage.removeItem('waynesCart');
  updateCartBadge();
}

function updateCartBadge() {
  const cartBadge = document.querySelector('.cart-badge');
  if (cartBadge) {
    cartBadge.style.display = 'none';
  }
}

function cleanupOldOrders() {
  const order = orderData.getOrder();
  if (!order) return;

  const orderDate = new Date(order.orderDate);
  const now = new Date();
  const hoursDiff = (now - orderDate) / (1000 * 60 * 60);

  if (hoursDiff >= 24) {
    console.log('🗑️ Cleaning up old order data');
    orderData.clearOrder();
  }
}

// Export functions
window.orderSuccess = {
  getOrder: orderData.getOrder,
  clearOrder: orderData.clearOrder,
  printOrder: handlers.printOrder,
  sendEmail: handlers.sendEmailReceipt,
  downloadInvoice: handlers.downloadInvoice
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initOrderSuccessPage);
} else {
  initOrderSuccessPage();
}

cleanupOldOrders();

window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    initOrderSuccessPage();
  }
});   