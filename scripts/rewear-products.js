/* Shared product utilities for RE:WEAR EDS blocks */

export async function loadProducts() {
  try {
    const res = await fetch('/data/products.json');
    const data = await res.json();
    let all = Array.isArray(data) ? data : (data.data || []);
    const approved = JSON.parse(localStorage.getItem('rewear_approved_products') || '[]');
    const removed = JSON.parse(localStorage.getItem('rewear_removed') || '[]');
    all = [...all, ...approved].filter(p => !removed.includes(String(p.id)));
    return all;
  } catch (_) { return []; }
}

export function resizeImg(url, w = 600) {
  if (!url) return '';
  if (url.includes('westside.com') && url.includes('width=')) {
    return url.replace(/width=\d+/, `width=${w}`);
  }
  return url;
}

export function getSold() {
  return JSON.parse(localStorage.getItem('rewear_sold') || '[]');
}

export function isSold(id) {
  return getSold().includes(String(id));
}

export function getProductById(all, id) {
  return all.find(p => String(p.id) === String(id));
}

export function buildProductCard(p, wishlistIds = []) {
  const sold = isSold(p.id);
  const img = resizeImg((p.images || [])[0], 480);
  const inWL = wishlistIds.includes(String(p.id));
  const saving = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
  return `
    <div class="product-card${sold ? ' is-sold' : ''}" data-id="${p.id}">
      <a href="/product?id=${p.id}" class="product-card-img">
        ${img ? `<img src="${img}" alt="${p.name}" loading="lazy"/>` : `<div class="img-placeholder"></div>`}
        ${sold ? `<div class="sold-overlay"><span>Sold Out</span></div>` : ''}
        <button class="product-wishlist${inWL ? ' active' : ''}" data-wl="${p.id}" aria-label="Wishlist" onclick="event.preventDefault();event.stopPropagation();">
          ${inWL ? '♥' : '♡'}
        </button>
      </a>
      <div class="product-card-body">
        <p class="product-brand">${p.brand || ''}</p>
        <p class="product-name">${p.name}</p>
        <div class="product-pricing">
          <span class="product-price">₹${p.price?.toLocaleString('en-IN') || ''}</span>
          ${p.originalPrice ? `<span class="product-orig">₹${p.originalPrice.toLocaleString('en-IN')}</span>` : ''}
          ${saving >= 10 ? `<span class="product-size-pip">${saving}% off</span>` : ''}
        </div>
      </div>
    </div>`;
}

export function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('rewear_user') || 'null'); } catch (_) { return null; }
}

export function requireAuth(redirectTo = '/login') {
  if (!getCurrentUser()) {
    window.location.href = redirectTo;
    return false;
  }
  return true;
}

export function requireRole(role, redirectTo = '/') {
  const u = getCurrentUser();
  if (!u || u.role !== role) { window.location.href = redirectTo; return false; }
  return true;
}
