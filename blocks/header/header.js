export default function decorate(block) {
  block.innerHTML = `
    <nav class="nav">
      <div class="container nav-inner">
        <a href="/" class="nav-logo">RE<span>:</span>WEAR</a>
        <ul class="nav-links" id="navLinks" role="list">
          <li><a href="/">Home</a></li>
          <li><a href="/browse">Browse</a></li>
          <li><a href="/collection">Discover</a></li>
          <li><a href="/how-it-works">How It Works</a></li>
          <li id="navAdminLinkWrap" class="is-hidden"><a href="/admin">Admin</a></li>
        </ul>
        <div class="nav-actions">
          <form class="nav-search" id="navSearchForm" role="search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input type="search" placeholder="Search pieces…" id="navSearchInput" aria-label="Search"/>
          </form>
          <a href="/cart" class="nav-icon-btn" aria-label="Cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
            <span class="cart-badge" id="cartBadge" style="display:none"></span>
          </a>
          <a href="/login" class="btn btn-secondary nav-login-btn" id="navLoginLink">Login</a>
          <div class="nav-profile-wrap is-hidden" id="navUserMenu">
            <button class="nav-avatar nav-icon-btn" aria-label="Profile">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
            </button>
            <div class="nav-hover-dropdown">
              <div class="nav-hover-user">
                <span id="navDropdownName"></span>
                <span id="navDropdownEmail"></span>
              </div>
              <div class="nav-hover-divider"></div>
              <a href="/profile" class="nav-hover-item">My Profile</a>
              <a href="/orders" class="nav-hover-item">My Orders</a>
              <a href="/wishlist" class="nav-hover-item">Wishlist</a>
              <a href="/sell" class="nav-hover-item" id="dropdownSellLink"><span id="dropdownSellText">Start Selling</span></a>
              <div class="nav-hover-divider"></div>
              <button class="nav-hover-item nav-hover-logout" id="navLogoutBtn">Sign Out</button>
            </div>
          </div>
          <button class="nav-hamburger" id="navHamburger" aria-label="Menu" aria-expanded="false">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </nav>
  `;

  syncNav();
  updateCartBadge();

  const hamburger = block.querySelector('#navHamburger');
  const links = block.querySelector('#navLinks');
  hamburger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(open));
  });

  block.querySelector('#navSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = block.querySelector('#navSearchInput').value.trim();
    if (q) window.location.href = `/browse?q=${encodeURIComponent(q)}`;
  });

  block.querySelector('#navLogoutBtn').addEventListener('click', () => {
    localStorage.removeItem('rewear_user');
    window.location.href = '/';
  });
}

function syncNav() {
  const raw = localStorage.getItem('rewear_user');
  const loginLink = document.getElementById('navLoginLink');
  const userMenu = document.getElementById('navUserMenu');
  const adminWrap = document.getElementById('navAdminLinkWrap');
  const nameEl = document.getElementById('navDropdownName');
  const emailEl = document.getElementById('navDropdownEmail');
  const sellText = document.getElementById('dropdownSellText');

  if (!raw) {
    if (loginLink) loginLink.classList.remove('is-hidden');
    if (userMenu) userMenu.classList.add('is-hidden');
    if (adminWrap) adminWrap.classList.add('is-hidden');
    return;
  }
  try {
    const user = JSON.parse(raw);
    if (loginLink) loginLink.classList.add('is-hidden');
    if (userMenu) userMenu.classList.remove('is-hidden');
    if (nameEl) nameEl.textContent = user.name || user.email;
    if (emailEl) emailEl.textContent = user.email;
    if (sellText) sellText.textContent = (user.role === 'seller' || user.role === 'admin') ? 'Seller Dashboard' : 'Start Selling';
    if (adminWrap) {
      if (user.role === 'admin') adminWrap.classList.remove('is-hidden');
      else adminWrap.classList.add('is-hidden');
    }
  } catch (_) { /* noop */ }
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const cart = JSON.parse(localStorage.getItem('rewear_cart') || '[]');
  const count = cart.reduce((s, i) => s + (i.qty || 1), 0);
  badge.textContent = count || '';
  badge.style.display = count ? 'flex' : 'none';
}
