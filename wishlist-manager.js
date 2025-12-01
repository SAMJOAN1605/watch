/* Wishlist manager for Waynes — lightweight localStorage-based wishlist
   Features:
   - add/remove/toggle wishlist items
   - render wishlist page
   - attach small wishlist buttons to .pro cards across the site
   - move-to-cart integration with window.cartManager (if present)
*/

const WISHLIST_KEY = 'waynesWishlist';
let wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];

function saveWishlist() { localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist)); }

function getTotalItems() { return wishlist.reduce((s,i)=> s + (i.quantity||1), 0); }

function updateWishlistBadge() {
  const link = document.querySelector('a[href="wishlist.html"]');
  if (!link) return;
  let badge = link.querySelector('.cart-badge');
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'cart-badge';
    badge.style.display = 'inline-block';
    link.style.position = 'relative';
    link.appendChild(badge);
  }
  const total = wishlist.length;
  badge.textContent = total;
  badge.style.display = total > 0 ? 'inline-flex' : 'none';
  // small pop animation to draw attention
  badge.classList.remove('badge-pop');
  void badge.offsetWidth;
  if (total > 0) badge.classList.add('badge-pop');
}

function extractProductData(card) {
  if (!card) return null;
  const name = card.querySelector('h5')?.textContent.trim() || 'Unknown product';
  const priceText = card.querySelector('h4')?.textContent || '₹0';
  const price = parseInt(priceText.replace(/[₹,\s]/g, '')) || 0;
  const image = card.querySelector('img')?.src || 'img/watch.jpg';
  const brand = card.querySelector('.des span')?.textContent.trim() || 'Waynes';
  const id = `${name.toLowerCase().replace(/\s+/g,'-')}-${price}`;
  return { id, name, price, image, brand, description: `${brand} ${name}`, quantity: 1 };
}

function findIndexById(id) { return wishlist.findIndex(i => i.id === id); }

function addToWishlist(product) {
  if (!product || !product.id) return false;
  const idx = findIndexById(product.id);
  if (idx >= 0) {
    // already exists — do nothing (or optionally keep only once)
    showNotification(`${product.name} is already in your wishlist.`, 'success');
    return true;
  }
  wishlist.push(product);
  saveWishlist();
  updateWishlistBadge();
  // animate header icon if present
  const headerLink = document.querySelector('a[href="wishlist.html"]');
  if (headerLink) {
    const b = headerLink.querySelector('.cart-badge');
    if (b) { b.classList.remove('badge-pop'); void b.offsetWidth; b.classList.add('badge-pop'); }
    const icon = headerLink.querySelector('i');
    if (icon) { icon.classList.add('wish-pulse'); setTimeout(()=> icon.classList.remove('wish-pulse'), 360); }
  }
  showNotification(`${product.name} added to wishlist!`);
  refreshProductButtons();
  renderWishlist();
  return true;
}

function removeFromWishlist(id) {
  const idx = findIndexById(id);
  if (idx === -1) return;
  const removed = wishlist.splice(idx, 1)[0];
  saveWishlist();
  updateWishlistBadge();
  showNotification(`${removed.name} removed from wishlist`, 'success');
  renderWishlist();
  // animate header if present
  const headerLink = document.querySelector('a[href="wishlist.html"]');
  if (headerLink) {
    const b = headerLink.querySelector('.cart-badge');
    if (b) { b.classList.remove('badge-pop'); void b.offsetWidth; b.classList.add('badge-pop'); }
    const icon = headerLink.querySelector('i');
    if (icon) { icon.classList.add('wish-pulse'); setTimeout(()=> icon.classList.remove('wish-pulse'), 360); }
  }
  refreshProductButtons();
}

function moveToCart(id) {
  const idx = findIndexById(id);
  if (idx === -1) return;
  const item = wishlist[idx];
  if (window.cartManager && typeof window.cartManager.addToCart === 'function') {
    window.cartManager.addToCart(item);
    removeFromWishlist(id);
    showNotification(`${item.name} moved to cart`);
  } else {
    // fallback: tell user
    showNotification('Cart manager not available', 'error');
  }
}

function renderWishlist() {
  const table = document.getElementById('wishlist-items');
  const empty = document.getElementById('empty-wishlist');
  if (!table) return;
  table.innerHTML = '';
  if (!wishlist || wishlist.length === 0) {
    if (empty) empty.style.display = 'block';
    const wrapper = document.getElementById('wishlist-table-wrapper');
    if (wrapper) wrapper.style.display = 'none';
    return;
  }
  if (empty) empty.style.display = 'none';
  const wrapper = document.getElementById('wishlist-table-wrapper');
  if (wrapper) wrapper.style.display = 'block';

  wishlist.forEach(item => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><img src="${item.image}" alt="${item.name}" class="table-img"></td>
      <td>
        <h3 class="table-title">${item.name}</h3>
        <p class="table-description">${item.description || item.brand || ''}</p>
      </td>
      <td><span class="table-price">₹${item.price.toLocaleString('en-IN')}</span></td>
      <td style="text-align:center;">
        <button class="cta-btn primary move-to-cart" data-product-id="${item.id}">Move to Cart</button>
        <button class="clear-cart-btn remove-from-wishlist" data-product-id="${item.id}" style="margin-left:.5rem;background:transparent;border:2px solid #ddd;color:#333;">Remove</button>
      </td>
    `;
    table.appendChild(row);
  });

  // wire up buttons
  document.querySelectorAll('.remove-from-wishlist').forEach(btn => btn.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.productId;
    removeFromWishlist(id);
  }));

  document.querySelectorAll('.move-to-cart').forEach(btn => btn.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.productId;
    moveToCart(id);
  }));
}

// small toast / notification helper (re-uses cart patterns)
function showNotification(message, type = 'success') {
  const existing = document.querySelector('.cart-notification');
  if (existing) existing.remove();
  const notification = document.createElement('div');
  notification.className = `cart-notification ${type}`;
  notification.innerHTML = ` <i class="bi bi-${type === 'success' ? 'check-circle-fill' : 'exclamation-circle-fill'}"></i><span>${message}</span>`;
  document.body.appendChild(notification);
  setTimeout(() => notification.classList.add('show'), 10);
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 2500);
}

// add small wishlist button to product cards across the site
function attachWishlistButtons() {
  document.querySelectorAll('.pro').forEach(card => {
    if (card.querySelector('.wish-icon')) return; // already attached

    // Create a small wishlist button (heart)
    const btn = document.createElement('button');
    btn.className = 'wish-icon';
    btn.title = 'Add to wishlist';
    btn.style.cssText = 'position:absolute; right:12px; top:8px; border:none; background:rgba(255,255,255,0.9); padding:.35rem; border-radius:10px; cursor:pointer; box-shadow:0 2px 8px rgba(0,0,0,0.08);';
    btn.innerHTML = '<i class="bi bi-heart"></i>';

    // Positioning: make parent position relative
    card.style.position = 'relative';
    card.insertBefore(btn, card.firstChild);

    // set filled state if already in wishlist
    const maybeProduct = extractProductData(card);
    if (maybeProduct && findIndexById(maybeProduct.id) >= 0) {
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      btn.querySelector('i').classList.add('text-danger');
    } else {
      btn.setAttribute('aria-pressed', 'false');
    }

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const product = extractProductData(card);
      if (!product) return;
      const idx = findIndexById(product.id);
      if (idx >= 0) {
        removeFromWishlist(product.id);
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
        btn.querySelector('i').classList.remove('text-danger');
        btn.classList.add('wish-pulse'); setTimeout(()=> btn.classList.remove('wish-pulse'), 320);
      } else {
        addToWishlist(product);
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        btn.querySelector('i').classList.add('text-danger');
        btn.classList.add('wish-pulse'); setTimeout(()=> btn.classList.remove('wish-pulse'), 320);
      }
    });
  });
}

function refreshProductButtons() {
  document.querySelectorAll('.pro').forEach(card => {
    const product = extractProductData(card);
    const btn = card.querySelector('.wish-icon');
    if (!btn) return;
    const i = btn.querySelector('i');
    if (product && findIndexById(product.id) >= 0) i.classList.add('text-danger'); else i.classList.remove('text-danger');
  });
}

function initializeWishlist() {
  updateWishlistBadge();
  attachWishlistButtons();
  renderWishlist();

  // if products are loaded dynamically later, expose refresh
  window.wishlistManager = {
    addToWishlist,
    removeFromWishlist,
    moveToCart,
    getWishlist: () => wishlist,
    refresh: () => { attachWishlistButtons(); refreshProductButtons(); updateWishlistBadge(); renderWishlist(); }
  };
}

document.addEventListener('DOMContentLoaded', initializeWishlist);
