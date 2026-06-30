export default function decorate(block) {
  const user = JSON.parse(localStorage.getItem('rewear_user') || 'null');
  if (!user) { window.location.href = '/login?redirect=/checkout'; return; }
  const cart = JSON.parse(localStorage.getItem('rewear_cart') || '[]');
  if (!cart.length) { window.location.href = '/cart'; return; }
  renderDelivery(block, cart, user);
}

function buildSummaryHTML(cart) {
  const subtotal = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0);
  const delivery = subtotal >= 999 ? 0 : 49;
  const total = subtotal + delivery;
  return `
    <div class="checkout-summary">
      <div class="checkout-summary-title">Order Summary</div>
      <div class="checkout-items">
        ${cart.map(i => `
          <div class="checkout-item">
            <div class="checkout-item-img"><img src="${i.image || ''}" alt="${i.name}" onerror="this.src=''"/></div>
            <div class="checkout-item-info"><div class="checkout-item-name">${i.name}</div><div class="checkout-item-meta">${i.brand || ''} ${i.size ? '· ' + i.size : ''}</div></div>
            <div class="checkout-item-price">₹${i.price?.toLocaleString('en-IN')}</div>
          </div>`).join('')}
      </div>
      <div class="checkout-summary-rows">
        <div class="checkout-summary-row"><span>Subtotal</span><span>₹${subtotal.toLocaleString('en-IN')}</span></div>
        <div class="checkout-summary-row"><span>Delivery</span><span>${delivery === 0 ? 'Free' : '₹' + delivery}</span></div>
        <div class="checkout-summary-row total"><span>Total</span><span id="checkoutTotal">₹${total.toLocaleString('en-IN')}</span></div>
      </div>
    </div>`;
}

function updateProgress(block, step) {
  const steps = block.querySelectorAll('.checkout-step');
  steps.forEach((s, i) => {
    s.classList.toggle('active', i === step);
    s.classList.toggle('done', i < step);
  });
}

function renderDelivery(block, cart, user) {
  block.innerHTML = `
    <div class="checkout-progress">
      <div class="container"><div class="checkout-steps">
        <div class="checkout-step active"><div class="step-num">1</div><div class="step-label">Delivery</div></div>
        <div class="checkout-step-line"></div>
        <div class="checkout-step"><div class="step-num">2</div><div class="step-label">Payment</div></div>
        <div class="checkout-step-line"></div>
        <div class="checkout-step"><div class="step-num">3</div><div class="step-label">Confirmed</div></div>
      </div></div>
    </div>
    <div class="checkout-main container">
      <div class="checkout-form-section">
        <div class="checkout-section-title">Delivery Details</div>
        <form class="checkout-form" id="deliveryForm" novalidate>
          <div class="checkout-row">
            <div class="checkout-field"><label>First Name</label><input type="text" id="cfirst" required placeholder="Priya"/><span class="checkout-err"></span></div>
            <div class="checkout-field"><label>Last Name</label><input type="text" id="clast" required placeholder="Singh"/><span class="checkout-err"></span></div>
          </div>
          <div class="checkout-field"><label>Email</label><input type="email" id="cemail" value="${user.email}" required/><span class="checkout-err"></span></div>
          <div class="checkout-field"><label>Phone</label><input type="tel" id="cphone" required placeholder="9876543210"/><span class="checkout-err"></span></div>
          <div class="checkout-field"><label>Address</label><input type="text" id="caddress" required placeholder="Flat / Building / Street"/><span class="checkout-err"></span></div>
          <div class="checkout-row">
            <div class="checkout-field"><label>City</label><input type="text" id="ccity" required placeholder="Mumbai"/><span class="checkout-err"></span></div>
            <div class="checkout-field"><label>Pincode</label><input type="text" id="cpincode" maxlength="6" placeholder="400001"/><span class="pin-status" id="pinStatus"></span></div>
          </div>
          <div class="checkout-field"><label>State</label><input type="text" id="cstate" placeholder="Maharashtra"/></div>
          <div class="delivery-options">
            <label class="delivery-option selected"><input type="radio" name="delivery" value="standard" checked/><div class="delivery-option-info"><div class="delivery-option-name">Standard Delivery</div><div class="delivery-option-desc">5-7 business days</div></div><span class="delivery-option-price">₹49</span></label>
            <label class="delivery-option"><input type="radio" name="delivery" value="express"/><div class="delivery-option-info"><div class="delivery-option-name">Express Delivery</div><div class="delivery-option-desc">2-3 business days</div></div><span class="delivery-option-price">₹99</span></label>
            <label class="delivery-option"><input type="radio" name="delivery" value="free"/><div class="delivery-option-info"><div class="delivery-option-name">Free Delivery</div><div class="delivery-option-desc">7-10 business days</div></div><span class="delivery-option-price">Free</span></label>
          </div>
          <button type="submit" class="btn btn-primary checkout-continue">Continue to Payment</button>
        </form>
      </div>
      ${buildSummaryHTML(cart)}
    </div>
  `;

  block.querySelector('#cpincode').addEventListener('input', async (e) => {
    const pin = e.target.value;
    const status = block.querySelector('#pinStatus');
    if (pin.length === 6) {
      status.textContent = 'Looking up…';
      status.className = 'pin-status loading';
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
        const data = await res.json();
        if (data[0]?.Status === 'Success') {
          const p = data[0].PostOffice[0];
          block.querySelector('#ccity').value = p.District;
          block.querySelector('#cstate').value = p.State;
          status.textContent = `✓ ${p.District}, ${p.State}`;
          status.className = 'pin-status ok';
        } else {
          status.textContent = 'Pincode not found';
          status.className = 'pin-status error';
        }
      } catch (_) { status.textContent = ''; status.className = 'pin-status'; }
    }
  });

  block.querySelectorAll('.delivery-option').forEach(opt => {
    opt.addEventListener('click', () => {
      block.querySelectorAll('.delivery-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });

  block.querySelector('#deliveryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const addr = {
      first: block.querySelector('#cfirst').value.trim(),
      last: block.querySelector('#clast').value.trim(),
      email: block.querySelector('#cemail').value.trim(),
      phone: block.querySelector('#cphone').value.trim(),
      address: block.querySelector('#caddress').value.trim(),
      city: block.querySelector('#ccity').value.trim(),
      pincode: block.querySelector('#cpincode').value.trim(),
      state: block.querySelector('#cstate').value.trim(),
      delivery: block.querySelector('input[name="delivery"]:checked')?.value || 'standard',
    };
    if (!addr.first || !addr.last || !addr.address || !addr.city) {
      alert('Please fill all required fields.');
      return;
    }
    sessionStorage.setItem('rewear_checkout_addr', JSON.stringify(addr));
    renderPayment(block, cart, user, addr);
  });
}

function renderPayment(block, cart, user, addr) {
  block.innerHTML = `
    <div class="checkout-progress">
      <div class="container"><div class="checkout-steps">
        <div class="checkout-step done"><div class="step-num">1</div><div class="step-label">Delivery</div></div>
        <div class="checkout-step-line"></div>
        <div class="checkout-step active"><div class="step-num">2</div><div class="step-label">Payment</div></div>
        <div class="checkout-step-line"></div>
        <div class="checkout-step"><div class="step-num">3</div><div class="step-label">Confirmed</div></div>
      </div></div>
    </div>
    <div class="checkout-main container">
      <div class="checkout-form-section">
        <div class="checkout-section-title">Choose Payment Method</div>
        <div class="payment-options">
          <div class="payment-method">
            <label class="payment-option selected"><input type="radio" name="payment" value="upi" checked/>
              <span class="payment-option-icon">📱</span>
              <div><div class="payment-option-label">UPI</div><div class="payment-option-desc">Pay via any UPI app</div></div>
            </label>
            <div class="payment-detail"><div class="upi-apps">
              <button class="upi-app selected">GPay</button>
              <button class="upi-app">PhonePe</button>
              <button class="upi-app">Paytm</button>
            </div>
            <input class="pay-input" type="text" placeholder="Enter UPI ID (user@upi)"/></div>
          </div>
          <div class="payment-method">
            <label class="payment-option"><input type="radio" name="payment" value="card"/>
              <span class="payment-option-icon">💳</span>
              <div><div class="payment-option-label">Credit / Debit Card</div><div class="payment-option-desc">Visa, Mastercard, RuPay</div></div>
            </label>
            <div class="payment-detail"><input class="pay-input" type="text" placeholder="Card Number"/>
              <div class="pay-row"><input class="pay-input" type="text" placeholder="MM/YY"/><input class="pay-input" type="text" placeholder="CVV"/></div>
              <input class="pay-input" type="text" placeholder="Name on card"/></div>
          </div>
          <div class="payment-method">
            <label class="payment-option"><input type="radio" name="payment" value="cod"/>
              <span class="payment-option-icon">💵</span>
              <div><div class="payment-option-label">Cash on Delivery</div><div class="payment-option-desc">Pay when you receive</div></div>
            </label>
            <div class="payment-detail"><p class="pay-cod-note">Pay with cash when your order is delivered. A small COD fee of ₹20 may apply.</p></div>
          </div>
        </div>
        <button class="btn btn-primary checkout-continue" id="placeOrderBtn">Place Order</button>
      </div>
      ${buildSummaryHTML(cart)}
    </div>
  `;

  block.querySelectorAll('.payment-option').forEach(opt => {
    opt.addEventListener('click', () => {
      block.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });

  block.querySelectorAll('.upi-app').forEach(btn => {
    btn.addEventListener('click', () => {
      block.querySelectorAll('.upi-app').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });

  block.querySelector('#placeOrderBtn').addEventListener('click', () => placeOrder(block, cart, user, addr));
}

function placeOrder(block, cart, user, addr) {
  const method = block.querySelector('input[name="payment"]:checked')?.value || 'upi';
  const orderId = 'RW' + Date.now().toString().slice(-8);
  const order = {
    id: orderId,
    userId: user.id,
    userEmail: user.email,
    items: cart,
    address: addr,
    paymentMethod: method,
    status: 'Confirmed',
    placedAt: new Date().toISOString(),
    total: cart.reduce((s, i) => s + i.price * (i.qty || 1), 0),
  };
  const orders = JSON.parse(localStorage.getItem('rewear_orders') || '[]');
  orders.push(order);
  localStorage.setItem('rewear_orders', JSON.stringify(orders));

  const sold = JSON.parse(localStorage.getItem('rewear_sold') || '[]');
  cart.forEach(i => { if (!sold.includes(String(i.id))) sold.push(String(i.id)); });
  localStorage.setItem('rewear_sold', JSON.stringify(sold));
  localStorage.removeItem('rewear_cart');

  renderConfirmed(block, orderId);
}

function renderConfirmed(block, orderId) {
  block.innerHTML = `
    <div class="checkout-progress">
      <div class="container"><div class="checkout-steps">
        <div class="checkout-step done"><div class="step-num">1</div><div class="step-label">Delivery</div></div>
        <div class="checkout-step-line"></div>
        <div class="checkout-step done"><div class="step-num">2</div><div class="step-label">Payment</div></div>
        <div class="checkout-step-line"></div>
        <div class="checkout-step active"><div class="step-num">3</div><div class="step-label">Confirmed</div></div>
      </div></div>
    </div>
    <div class="container checkout-confirmed">
      <div class="confirmed-icon">✓</div>
      <h1 class="confirmed-title">Order Confirmed!</h1>
      <p class="confirmed-id">Order ID: ${orderId}</p>
      <p style="color:var(--text-muted);max-width:40ch;text-align:center">Thank you for your purchase! You'll receive a confirmation email shortly.</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
        <a href="/orders" class="btn btn-primary">View Orders</a>
        <a href="/browse" class="btn btn-secondary">Continue Shopping</a>
      </div>
    </div>
  `;
}
