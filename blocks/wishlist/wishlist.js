import { loadProducts, resizeImg, isSold, getCurrentUser } from '../../scripts/rewear-products.js';

export default async function decorate(block) {
  const user = getCurrentUser();
  if (!user) { window.location.href = '/login'; return; }

  block.innerHTML = `
    <div class="wishlist-page container">
      <div class="page-header">
        <h1 class="page-title">My Wishlist</h1>
      </div>
      <div id="wlGrid" class="product-grid">
        ${[...Array(4)].map(() => '<div class="browse-skeleton"></div>').join('')}
      </div>
      <div id="wlEmpty" class="wl-empty is-hidden">
        <p>Your wishlist is empty. <a href="/browse">Browse pieces</a> to add some!</p>
      </div>
      <div id="wlToast" class="wl-toast is-hidden"></div>
    </div>
  `;

  const ids = JSON.parse(localStorage.getItem('rewear_wishlist') || '[]');
  if (!ids.length) {
    block.querySelector('#wlGrid').innerHTML = '';
    block.querySelector('#wlEmpty').classList.remove('is-hidden');
    return;
  }

  const all = await loadProducts();
  const products = ids.map(id => all.find(p => String(p.id) === String(id))).filter(Boolean);

  if (!products.length) {
    block.querySelector('#wlGrid').innerHTML = '';
    block.querySelector('#wlEmpty').classList.remove('is-hidden');
    return;
  }

  block.querySelector('#wlGrid').innerHTML = products.map(p => {
    const img = resizeImg((p.images||[])[0], 480);
    const sold = isSold(p.id);
    return `
      <div class="product-card${sold ? ' is-sold' : ''}" data-id="${p.id}">
        <div class="product-card-img">
          ${img ? `<img src="${img}" alt="${p.name}" loading="lazy"/>` : '<div class="img-placeholder"></div>'}
          ${sold ? '<div class="sold-overlay"><span>Sold Out</span></div>' : ''}
          <button class="product-wishlist active" data-wl="${p.id}" aria-label="Remove from wishlist">♥</button>
        </div>
        <div class="product-card-body">
          <p class="product-brand">${p.brand||''}</p>
          <p class="product-name">${p.name}</p>
          <div class="product-pricing">
            <span class="product-price">₹${p.price?.toLocaleString('en-IN')}</span>
            ${p.originalPrice ? `<span class="product-orig">₹${p.originalPrice.toLocaleString('en-IN')}</span>` : ''}
          </div>
          <button class="btn btn-primary wl-add-cart${sold ? ' is-sold-out' : ''}" data-id="${p.id}" ${sold ? 'disabled' : ''} style="width:100%;margin-top:10px;height:40px;font-size:12px;">
            ${sold ? 'Sold Out' : 'Add to Bag'}
          </button>
        </div>
      </div>`;
  }).join('');

  block.querySelectorAll('.product-wishlist').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.dataset.wl;
      let wl = JSON.parse(localStorage.getItem('rewear_wishlist') || '[]');
      wl = wl.filter(x => x !== id);
      localStorage.setItem('rewear_wishlist', JSON.stringify(wl));
      btn.closest('.product-card').remove();
      showToast(block, 'Removed from wishlist');
      if (!block.querySelectorAll('.product-card').length) {
        block.querySelector('#wlEmpty').classList.remove('is-hidden');
      }
    });
  });

  block.querySelectorAll('.wl-add-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!user) { window.location.href = '/login'; return; }
      const id = btn.dataset.id;
      const p = products.find(x => String(x.id) === String(id));
      if (!p) return;
      const cart = JSON.parse(localStorage.getItem('rewear_cart') || '[]');
      if (!cart.find(i => String(i.id) === String(id))) {
        cart.push({ id: p.id, name: p.name, brand: p.brand, price: p.price, originalPrice: p.originalPrice, image: resizeImg((p.images||[])[0], 480), size: p.size, qty: 1 });
        localStorage.setItem('rewear_cart', JSON.stringify(cart));
        showToast(block, 'Added to bag!');
        btn.textContent = 'Go to Bag';
        btn.onclick = () => { window.location.href = '/cart'; };
      } else {
        window.location.href = '/cart';
      }
    });
  });
}

function showToast(block, msg) {
  const t = block.querySelector('#wlToast');
  t.textContent = msg;
  t.classList.remove('is-hidden');
  setTimeout(() => t.classList.add('is-hidden'), 2500);
}
