export default function decorate(block) {
  renderCart(block);
}

function getCart() { return JSON.parse(localStorage.getItem('rewear_cart') || '[]'); }
function saveCart(cart) { localStorage.setItem('rewear_cart', JSON.stringify(cart)); }

function renderCart(block) {
  const cart = getCart();
  if (!cart.length) {
    block.innerHTML = `
      <div class="container cart-empty">
        <div class="cart-empty-inner">
          <div class="cart-empty-icon">🛍</div>
          <h2>Your bag is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <a href="/browse" class="btn btn-primary">Browse Pieces</a>
        </div>
      </div>`;
    return;
  }

  const subtotal = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0);
  const delivery = subtotal >= 999 ? 0 : 49;
  const total = subtotal + delivery;

  block.innerHTML = `
    <div class="container">
      <h1 class="cart-page-title">Your Bag <span class="cart-count-pill">${cart.length} item${cart.length !== 1 ? 's' : ''}</span></h1>
      <div class="cart-layout">
        <div class="cart-items" id="cartItems">
          ${cart.map(item => buildItemHTML(item)).join('')}
        </div>
        <div class="cart-summary">
          <h2 class="cart-summary-title">Order Summary</h2>
          <div class="cart-summary-rows" id="cartSummaryRows">
            <div class="cart-summary-row"><span>Subtotal</span><span>₹${subtotal.toLocaleString('en-IN')}</span></div>
            <div class="cart-summary-row"><span>Delivery</span><span>${delivery === 0 ? 'Free' : '₹' + delivery}</span></div>
            <div class="cart-summary-row total"><span>Total</span><span>₹${total.toLocaleString('en-IN')}</span></div>
          </div>
          <div class="cart-promo">
            <input type="text" class="cart-promo-input" id="promoInput" placeholder="Promo code"/>
            <button class="btn btn-secondary" onclick="applyPromo()">Apply</button>
          </div>
          <a href="/checkout" class="btn btn-primary cart-checkout-btn" id="checkoutBtn">Proceed to Checkout</a>
          <div class="cart-trust">
            <span>🔒 Secure checkout</span>
            <span>✓ Free delivery on orders above ₹999</span>
          </div>
        </div>
      </div>
    </div>
  `;

  initListeners(block);

  window.applyPromo = () => {
    const code = block.querySelector('#promoInput').value.trim().toUpperCase();
    if (code === 'REWEAR10') alert('10% discount applied! (Demo)');
    else alert('Invalid promo code.');
  };
}

function buildItemHTML(item) {
  return `
    <div class="cart-item" data-id="${item.id}" data-size="${item.size || ''}">
      <div class="cart-item-img">
        <img src="${item.image || ''}" alt="${item.name}" loading="lazy" onerror="this.src=''"/>
      </div>
      <div class="cart-item-info">
        <p class="cart-item-brand">${item.brand || ''}</p>
        <p class="cart-item-name">${item.name}</p>
        ${item.size ? `<p class="cart-item-size">Size: ${item.size}</p>` : ''}
        <p class="cart-item-price">₹${item.price?.toLocaleString('en-IN')}</p>
      </div>
      <div class="cart-item-actions">
        <div class="cart-item-qty">
          <button class="qty-btn qty-minus" aria-label="Decrease">−</button>
          <span class="qty-val">${item.qty || 1}</span>
          <button class="qty-btn qty-plus" aria-label="Increase">+</button>
        </div>
        <button class="cart-item-remove" aria-label="Remove item">Remove</button>
      </div>
    </div>`;
}

function initListeners(block) {
  block.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.cart-item');
      const id = row.dataset.id;
      const size = row.dataset.size;
      let cart = getCart();
      const idx = cart.findIndex(i => String(i.id) === String(id) && (i.size || '') === size);
      if (idx === -1) return;
      if ((cart[idx].qty || 1) <= 1) { cart.splice(idx, 1); }
      else cart[idx].qty = (cart[idx].qty || 1) - 1;
      saveCart(cart);
      renderCart(block);
    });
  });

  block.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.cart-item');
      const id = row.dataset.id;
      const size = row.dataset.size;
      let cart = getCart();
      const idx = cart.findIndex(i => String(i.id) === String(id) && (i.size || '') === size);
      if (idx === -1) return;
      cart[idx].qty = Math.min((cart[idx].qty || 1) + 1, 1); // thrift = qty 1 max
      saveCart(cart);
      renderCart(block);
    });
  });

  block.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.cart-item');
      const id = row.dataset.id;
      const size = row.dataset.size;
      let cart = getCart();
      cart = cart.filter(i => !(String(i.id) === String(id) && (i.size || '') === size));
      saveCart(cart);
      renderCart(block);
    });
  });
}
