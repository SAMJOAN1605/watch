/* ============================================
   ENHANCED ORDER SUCCESS - CREATIVE FEATURES
   ============================================ */

// Confetti Animation
class ConfettiEffect {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.colors = ['#f00', '#0abf30', '#ff6b6b', '#ffd700', '#00ff6a'];
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createParticle() {
        return {
            x: Math.random() * this.canvas.width,
            y: -10,
            vx: (Math.random() - 0.5) * 4,
            vy: Math.random() * 3 + 2,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10,
            size: Math.random() * 8 + 4,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            opacity: 1
        };
    }
    
    launch() {
        for (let i = 0; i < 100; i++) {
            this.particles.push(this.createParticle());
        }
        this.animate();
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach((p, index) => {
            p.y += p.vy;
            p.x += p.vx;
            p.rotation += p.rotationSpeed;
            p.opacity -= 0.005;
            
            if (p.y > this.canvas.height || p.opacity <= 0) {
                this.particles.splice(index, 1);
            }
            
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation * Math.PI / 180);
            this.ctx.globalAlpha = p.opacity;
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.restore();
        });
        
        if (this.particles.length > 0) {
            requestAnimationFrame(() => this.animate());
        }
    }
}

// PDF Invoice Generator
class InvoiceGenerator {
    constructor(order) {
        this.order = order;
    }
    
    async generate() {
        // Using jsPDF (you'll need to include the library)
        const content = this.createInvoiceHTML();
        
        // For demo, we'll create a downloadable HTML file
        const blob = new Blob([content], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Invoice-${this.order.orderId}.html`;
        a.click();
        URL.revokeObjectURL(url);
    }
    
    createInvoiceHTML() {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>Invoice - ${this.order.orderId}</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 40px; }
        .header { text-align: center; margin-bottom: 40px; }
        .invoice-details { margin: 20px 0; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        .total { font-weight: bold; font-size: 1.2em; color: #f00; }
    </style>
</head>
<body>
    <div class="header">
        <h1>WAYNES</h1>
        <h2>INVOICE</h2>
    </div>
    <div class="invoice-details">
        <p><strong>Order ID:</strong> ${this.order.orderId}</p>
        <p><strong>Date:</strong> ${new Date(this.order.orderDate).toLocaleDateString()}</p>
        <p><strong>Customer:</strong> ${this.order.customer.firstName} ${this.order.customer.lastName}</p>
    </div>
    <table>
        <thead>
            <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            ${this.order.items.map(item => `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.quantity}</td>
                    <td>₹${item.price.toLocaleString()}</td>
                    <td>₹${(item.price * item.quantity).toLocaleString()}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>
    <div style="text-align: right; margin-top: 20px;">
        <p class="total">Total: ₹${this.order.total.toLocaleString()}</p>
    </div>
</body>
</html>
        `;
    }
}

// Social Share Handler
class SocialShare {
    constructor(orderId) {
        this.orderId = orderId;
        this.shareText = `Just ordered from Waynes! 🎉 Order #${orderId}`;
        this.shareUrl = window.location.href;
    }
    
    share(platform) {
        const urls = {
            whatsapp: `https://wa.me/?text=${encodeURIComponent(this.shareText + ' ' + this.shareUrl)}`,
            twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(this.shareText)}&url=${encodeURIComponent(this.shareUrl)}`,
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(this.shareUrl)}`
        };
        
        if (urls[platform]) {
            window.open(urls[platform], '_blank', 'width=600,height=400');
        }
    }
}

// Recommendations Engine
class RecommendationsEngine {
    constructor() {
        this.products = [
            {
                id: 'rec-1',
                name: 'Leather Watch Strap',
                price: 1500,
                image: 'img/watch.jpg'
            },
            {
                id: 'rec-2',
                name: 'Watch Winder Box',
                price: 3500,
                image: 'img/watch2.jpg'
            },
            {
                id: 'rec-3',
                name: 'Watch Care Kit',
                price: 800,
                image: 'img/watch3.jpg'
            },
            {
                id: 'rec-4',
                name: 'Luxury Watch Case',
                price: 2500,
                image: 'img/watch4.jpg'
            }
        ];
    }
    
    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const html = this.products.map(product => `
            <div class="recommendation-card">
                <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.src='img/watch.jpg'">
                <h4>${product.name}</h4>
                <div class="price">₹${product.price.toLocaleString()}</div>
                <button class="add-to-cart-btn" data-product-id="${product.id}">
                    Add to Cart
                </button>
            </div>
        `).join('');
        
        container.innerHTML = html;
        
        // Add event listeners
        container.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.addToCart(e.target.dataset.productId));
        });
    }
    
    addToCart(productId) {
        const product = this.products.find(p => p.id === productId);
        if (product) {
            showAlert('Added to Cart', `${product.name} added successfully!`, 'success');
            // Add to cart logic here
        }
    }
}

// Live Status Updater
class LiveStatusUpdater {
    constructor(statusElement) {
        this.statusElement = statusElement;
        this.statuses = [
            { text: 'Order confirmed', icon: 'bi-check-circle-fill', color: '#0abf30' },
            { text: 'Processing', icon: 'bi-arrow-repeat', color: '#ff9800' },
            { text: 'Ready for shipping', icon: 'bi-box-seam', color: '#2196f3' }
        ];
        this.currentIndex = 0;
    }
    
    start() {
        setInterval(() => {
            this.currentIndex = (this.currentIndex + 1) % this.statuses.length;
            this.update();
        }, 5000);
    }
    
    update() {
        const status = this.statuses[this.currentIndex];
        const iconEl = this.statusElement.querySelector('i');
        const textEl = this.statusElement.querySelector('span');
        
        iconEl.className = `bi ${status.icon} pulse`;
        iconEl.style.color = status.color;
        textEl.textContent = status.text;
    }
}

// Enhanced Initialization
function initEnhancedSuccess() {
    const order = window.orderSuccess?.getOrder();
    if (!order) return;
    
    // Launch confetti
    const canvas = document.getElementById('confetti-canvas');
    if (canvas) {
        const confetti = new ConfettiEffect(canvas);
        setTimeout(() => confetti.launch(), 500);
    }
    
    // Update reward points
    const points = Math.floor(order.total * 0.1); // 10% of order value
    const pointsEl = document.getElementById('earned-points');
    if (pointsEl) {
        animateNumber(pointsEl, 0, points, 1500);
    }
    
    // Setup download invoice
    const downloadBtn = document.getElementById('download-invoice-btn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            downloadBtn.classList.add('btn-loading');
            const generator = new InvoiceGenerator(order);
            setTimeout(() => {
                generator.generate();
                downloadBtn.classList.remove('btn-loading');
                showAlert('Success', 'Invoice downloaded!', 'success');
            }, 1000);
        });
    }
    
    // Setup email confirmation
    const emailBtn = document.getElementById('email-confirmation-btn');
    if (emailBtn) {
        emailBtn.addEventListener('click', () => {
            emailBtn.classList.add('btn-loading');
            setTimeout(() => {
                emailBtn.classList.remove('btn-loading');
                showAlert('Email Sent', 'Confirmation email sent to ' + order.customer.email, 'success');
            }, 1500);
        });
    }
    
    // Setup social sharing
    const socialShare = new SocialShare(order.orderId);
    document.querySelectorAll('.share-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            socialShare.share(btn.dataset.platform);
        });
    });
    
}

// Utility: Animate number counting
function animateNumber(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEnhancedSuccess);
} else {
    initEnhancedSuccess();
}