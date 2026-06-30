import { loadProducts, resizeImg, getCurrentUser } from '../../scripts/rewear-products.js';

export default async function decorate(block) {
  const user = getCurrentUser();
  if (!user) { window.location.href = '/login'; return; }

  const orders = JSON.parse(localStorage.getItem('rewear_orders') || '[]').filter(o => o.userEmail === user.email);
  const wl = JSON.parse(localStorage.getItem('rewear_wishlist') || '[]');
  const cart = JSON.parse(localStorage.getItem('rewear_cart') || '[]');
  const initials = (user.name || user.email).split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  block.innerHTML = `
    <div class="profile-page container">
      <div class="profile-layout">
        <aside class="profile-sidebar">
          <div class="profile-avatar">${initials}</div>
          <h2 class="profile-name">${user.name || 'Member'}</h2>
          <p class="profile-email">${user.email}</p>
          <span class="profile-role-badge">${user.role}</span>
          <div class="profile-stats">
            <div class="profile-stat"><span class="profile-stat-num">${wl.length}</span><span class="profile-stat-label">Wishlist</span></div>
            <div class="profile-stat"><span class="profile-stat-num">${cart.length}</span><span class="profile-stat-label">Bag</span></div>
            <div class="profile-stat"><span class="profile-stat-num">${orders.length}</span><span class="profile-stat-label">Orders</span></div>
          </div>
          <nav class="profile-nav">
            <a href="/profile" class="profile-nav-item active">Profile</a>
            <a href="/orders" class="profile-nav-item">My Orders</a>
            <a href="/wishlist" class="profile-nav-item">Wishlist</a>
            <a href="/cart" class="profile-nav-item">My Bag</a>
            ${user.role === 'buyer' ? `<a href="/sell" class="profile-nav-item">Become a Seller</a>` : `<a href="/sell" class="profile-nav-item">Seller Dashboard</a>`}
            ${user.role === 'admin' ? `<a href="/admin" class="profile-nav-item">Admin Panel</a>` : ''}
            <button class="profile-nav-item profile-logout-btn" id="profileLogout">Sign Out</button>
          </nav>
        </aside>
        <main class="profile-main">
          <div class="profile-section">
            <div class="profile-section-header">
              <h2 class="profile-section-title">Account Info</h2>
            </div>
            <div class="profile-info-grid">
              <div class="profile-info-item"><span class="profile-info-label">Full Name</span><span class="profile-info-val">${user.name || '—'}</span></div>
              <div class="profile-info-item"><span class="profile-info-label">Email</span><span class="profile-info-val">${user.email}</span></div>
              <div class="profile-info-item"><span class="profile-info-label">Role</span><span class="profile-info-val" style="text-transform:capitalize">${user.role}</span></div>
              <div class="profile-info-item"><span class="profile-info-label">Member Since</span><span class="profile-info-val">${user.joinedAt ? new Date(user.joinedAt).toLocaleDateString('en-IN', {year:'numeric',month:'long'}) : '—'}</span></div>
            </div>
          </div>
          ${user.role === 'buyer' ? `
          <div class="profile-section">
            <div class="upgrade-card">
              <span class="upgrade-icon">🏷</span>
              <div class="upgrade-text">
                <h4>Start Selling on RE:WEAR</h4>
                <p>Turn your pre-loved wardrobe into earnings. Free listings, fast payouts.</p>
              </div>
              <a href="/sell" class="btn btn-accent upgrade-btn">Start Selling</a>
            </div>
          </div>` : ''}
          <div class="profile-section" id="wlPreviewSection">
            <div class="profile-section-header">
              <h2 class="profile-section-title">Wishlist Preview</h2>
              <a href="/wishlist" style="font-size:13px;color:var(--terra);">See All</a>
            </div>
            <div class="profile-mini-grid" id="wlPreview">
              <p class="muted-note">Loading…</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  `;

  block.querySelector('#profileLogout').addEventListener('click', () => {
    localStorage.removeItem('rewear_user');
    window.location.href = '/';
  });

  if (wl.length) {
    const all = await loadProducts();
    const wlProducts = wl.slice(0, 4).map(id => all.find(p => String(p.id) === String(id))).filter(Boolean);
    block.querySelector('#wlPreview').innerHTML = wlProducts.map(p => {
      const img = resizeImg((p.images||[])[0], 480);
      return `<a href="/product?id=${p.id}" class="product-card" style="text-decoration:none">
        <div class="product-card-img">${img ? `<img src="${img}" alt="${p.name}" loading="lazy"/>` : ''}</div>
        <div class="product-card-body"><p class="product-name">${p.name}</p><p class="product-price">₹${p.price?.toLocaleString('en-IN')}</p></div>
      </a>`;
    }).join('');
  } else {
    block.querySelector('#wlPreview').innerHTML = '<p class="muted-note">No wishlist items yet.</p>';
  }
}
