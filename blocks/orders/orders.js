import { getCurrentUser } from '../../scripts/rewear-products.js';

export default function decorate(block) {
  const user = getCurrentUser();
  if (!user) { window.location.href = '/login'; return; }

  const orders = JSON.parse(localStorage.getItem('rewear_orders') || '[]')
    .filter(o => o.userEmail === user.email || o.userId === user.id)
    .sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt));

  block.innerHTML = `
    <div class="orders-page container">
      <h1 class="page-title">My Orders</h1>
      ${!orders.length ? `
        <div class="orders-empty">
          <p>No orders yet. <a href="/browse">Start shopping!</a></p>
        </div>` : orders.map(o => `
        <div class="order-card">
          <div class="order-card-header">
            <div>
              <span class="order-id">Order #${o.id}</span>
              <span class="order-date">${new Date(o.placedAt).toLocaleDateString('en-IN', {day:'numeric',month:'long',year:'numeric'})}</span>
            </div>
            <span class="order-status order-status--${(o.status||'').toLowerCase().replace(/\s+/g,'-')}">${o.status || 'Confirmed'}</span>
          </div>
          <div class="order-items">
            ${(o.items||[]).map(i => `
              <div class="order-item">
                <div class="order-item-img"><img src="${i.image||''}" alt="${i.name}" onerror="this.src=''"/></div>
                <div class="order-item-info">
                  <p class="order-item-name">${i.name}</p>
                  <p class="order-item-meta">${i.brand||''} ${i.size ? '· Size ' + i.size : ''}</p>
                </div>
                <span class="order-item-price">₹${i.price?.toLocaleString('en-IN')}</span>
              </div>`).join('')}
          </div>
          <div class="order-card-footer">
            <div class="order-address">
              ${o.address ? `<span>📍 ${o.address.address || ''}, ${o.address.city || ''} ${o.address.pincode || ''}</span>` : ''}
            </div>
            <span class="order-total">Total: <strong>₹${(o.total||0).toLocaleString('en-IN')}</strong></span>
          </div>
        </div>`).join('')}
    </div>
  `;
}
