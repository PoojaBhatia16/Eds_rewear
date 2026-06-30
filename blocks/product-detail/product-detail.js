import { loadProducts, resizeImg, isSold, getCurrentUser } from '../../scripts/rewear-products.js';

export default async function decorate(block) {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) { block.innerHTML = '<div class="container"><p>Product not found.</p></div>'; return; }

  block.innerHTML = '<div class="container"><div class="pp-gallery-skeleton"></div></div>';
  const all = await loadProducts();
  const p = all.find(x => String(x.id) === String(id));
  if (!p) { block.innerHTML = '<div class="container"><p>Product not found.</p></div>'; return; }

  const sold = isSold(p.id);
  const user = getCurrentUser();
  const isOwn = user && (String(p.sellerId) === String(user.id) || p.sellerEmail === user.email);
  const wl = JSON.parse(localStorage.getItem('rewear_wishlist') || '[]');
  const inWL = wl.includes(String(p.id));
  const saving = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
  const imgs = (p.images || []).slice(0, 4);

  block.innerHTML = `
    <div class="pp-page">
      <div class="container">
        <nav class="pp-breadcrumb">
          <a href="/">Home</a> <span>›</span>
          <a href="/browse">Browse</a> <span>›</span>
          <span aria-current="page">${p.name}</span>
        </nav>
        <div class="pp-layout">
          <div class="pp-gallery${sold ? ' is-sold' : ''}">
            ${imgs.map((src, i) => `<img class="pp-gallery-img" src="${resizeImg(src, 990)}" alt="${p.name} view ${i+1}" loading="${i === 0 ? 'eager' : 'lazy'}" onclick="openLightbox('${src}')"/>`).join('')}
            ${sold ? '<div class="sold-overlay"><span>Sold Out</span></div>' : ''}
          </div>
          <div class="pp-info">
            <div class="pp-brand-row">
              <span class="pp-brand">${p.brand || ''}</span>
              <button class="pp-wishlist-btn${inWL ? ' active' : ''}" id="ppWishlistBtn" aria-label="Wishlist">${inWL ? '♥' : '♡'}</button>
            </div>
            <h1 class="pp-title">${p.name}</h1>
            <div class="pp-pricing">
              <span class="pp-price">₹${p.price?.toLocaleString('en-IN')}</span>
              ${p.originalPrice ? `<span class="pp-orig">₹${p.originalPrice.toLocaleString('en-IN')}</span>` : ''}
              ${saving >= 10 ? `<span class="pp-saving">${saving}% off</span>` : ''}
            </div>
            <hr class="pp-divider"/>
            ${p.colors?.length ? `<div class="pp-section"><span class="pp-section-label">Color: ${p.colors.join(', ')}</span></div>` : ''}
            <div class="pp-section">
              <div class="pp-section-header">
                <span class="pp-section-label">Size</span>
                <button class="pp-size-guide" id="sizeGuideBtn">Size Guide</button>
              </div>
              <div class="pp-size-chips">
                <button class="pp-size-chip selected" data-size="${p.size}">${p.size}</button>
              </div>
            </div>
            <button class="btn btn-primary pp-add-btn${sold ? ' is-sold-out' : ''}${isOwn ? ' is-own-listing' : ''}" id="addToCartBtn" ${sold || isOwn ? 'disabled' : ''}>
              ${isOwn ? 'Your Listing' : sold ? 'Sold Out' : 'Add to Bag'}
            </button>
            <div class="pp-trust">
              <div class="pp-trust-item"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>Verified Quality</div>
              <div class="pp-trust-item"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>Easy Returns</div>
              <div class="pp-trust-item"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>Secure Pay</div>
            </div>
            <div class="pp-accordion">
              <div class="pp-acc-item">
                <button class="pp-acc-trigger" aria-expanded="true">
                  Product Details
                  <svg class="pp-acc-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div class="pp-acc-body">
                  <div class="pp-detail-grid">
                    <span class="pp-detail-label">Condition</span><span class="pp-detail-val">${p.condition || '—'}</span>
                    <span class="pp-detail-label">Material</span><span class="pp-detail-val">${p.material || '—'}</span>
                    <span class="pp-detail-label">Category</span><span class="pp-detail-val">${p.category || '—'}</span>
                    <span class="pp-detail-label">Gender</span><span class="pp-detail-val">${p.gender || '—'}</span>
                  </div>
                  ${p.description ? `<p class="pp-description">${p.description}</p>` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="pp-similar" id="ppSimilar"></div>
      </div>
    </div>
    <div class="modal-overlay" id="sizeGuideModal" hidden>
      <div class="modal-card">
        <div class="modal-header"><h2>Size Guide</h2><button class="modal-close" id="closeSizeGuide">✕</button></div>
        <table class="size-table"><thead><tr><th>Size</th><th>Chest (in)</th><th>Waist (in)</th></tr></thead>
          <tbody><tr><td>XS</td><td>32-33</td><td>24-25</td></tr><tr><td>S</td><td>34-35</td><td>26-27</td></tr><tr><td>M</td><td>36-37</td><td>28-29</td></tr><tr><td>L</td><td>38-40</td><td>30-32</td></tr><tr><td>XL</td><td>41-43</td><td>33-35</td></tr></tbody>
        </table>
        <p class="modal-note">Measurements are approximate. When in doubt, size up for comfort.</p>
      </div>
    </div>
    <div class="modal-overlay" id="lightboxModal" hidden onclick="this.setAttribute('hidden','')">
      <img id="lightboxImg" src="" alt="" style="max-width:90vw;max-height:90vh;object-fit:contain;border-radius:8px;"/>
    </div>
  `;

  block.querySelector('#addToCartBtn')?.addEventListener('click', () => {
    if (!user) { window.location.href = '/login'; return; }
    const cart = JSON.parse(localStorage.getItem('rewear_cart') || '[]');
    const exists = cart.find(i => String(i.id) === String(p.id));
    if (!exists) {
      cart.push({ id: p.id, name: p.name, brand: p.brand, price: p.price, originalPrice: p.originalPrice, image: resizeImg((p.images||[])[0], 480), size: p.size, qty: 1 });
      localStorage.setItem('rewear_cart', JSON.stringify(cart));
    }
    block.querySelector('#addToCartBtn').textContent = 'Go to Bag';
    block.querySelector('#addToCartBtn').onclick = () => { window.location.href = '/cart'; };
  });

  block.querySelector('#ppWishlistBtn')?.addEventListener('click', () => {
    if (!user) { window.location.href = '/login'; return; }
    const wlArr = JSON.parse(localStorage.getItem('rewear_wishlist') || '[]');
    const btn = block.querySelector('#ppWishlistBtn');
    if (wlArr.includes(String(p.id))) {
      const next = wlArr.filter(x => x !== String(p.id));
      localStorage.setItem('rewear_wishlist', JSON.stringify(next));
      btn.classList.remove('active');
      btn.textContent = '♡';
    } else {
      wlArr.push(String(p.id));
      localStorage.setItem('rewear_wishlist', JSON.stringify(wlArr));
      btn.classList.add('active');
      btn.textContent = '♥';
    }
  });

  block.querySelector('#sizeGuideBtn')?.addEventListener('click', () => block.querySelector('#sizeGuideModal').removeAttribute('hidden'));
  block.querySelector('#closeSizeGuide')?.addEventListener('click', () => block.querySelector('#sizeGuideModal').setAttribute('hidden', ''));

  window.openLightbox = (src) => {
    block.querySelector('#lightboxImg').src = src;
    block.querySelector('#lightboxModal').removeAttribute('hidden');
  };

  const similar = all.filter(x => x.id !== p.id && (x.category === p.category || x.gender === p.gender)).slice(0, 4);
  if (similar.length) {
    block.querySelector('#ppSimilar').innerHTML = `
      <h2 class="pp-similar-title">You may also like</h2>
      <div class="pp-similar-grid">
        ${similar.map(s => {
          const sImg = resizeImg((s.images||[])[0], 480);
          return `<a href="/product?id=${s.id}" class="product-card" style="text-decoration:none">
            <div class="product-card-img">${sImg ? `<img src="${sImg}" alt="${s.name}" loading="lazy"/>` : ''}</div>
            <div class="product-card-body"><p class="product-brand">${s.brand||''}</p><p class="product-name">${s.name}</p><div class="product-pricing"><span class="product-price">₹${s.price?.toLocaleString('en-IN')}</span></div></div>
          </a>`;
        }).join('')}
      </div>`;
  }

  block.querySelectorAll('.pp-acc-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
    });
  });
}
