const PENDING_KEY  = 'rewear_pending_products';
const APPROVED_KEY = 'rewear_approved_products';
const REJECTED_KEY = 'rewear_rejected_products';
const USERS_KEY    = 'rewear_users';

const ICON = {
  check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  x:     '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  undo:  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  inbox: '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 6h13l3 6v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-6l3.5-6z"/></svg>',
  image: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5L5 20"/></svg>',
  star:  '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.3 6.8.6-5.1 4.5 1.5 6.7L12 17.3 5.9 20.6l1.5-6.7L2.3 8.9l6.8-.6z"/></svg>',
  trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
  arrow: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
};

let activeTab = 'pending';
let baseProducts = [];

function getList(key) {
  const map = { pending: PENDING_KEY, approved: APPROVED_KEY, rejected: REJECTED_KEY };
  try { return JSON.parse(localStorage.getItem(map[key])) || []; } catch { return []; }
}
function setList(key, arr) {
  const map = { pending: PENDING_KEY, approved: APPROVED_KEY, rejected: REJECTED_KEY };
  localStorage.setItem(map[key], JSON.stringify(arr));
}
function getUsers() { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; } }
function setUsers(arr) { localStorage.setItem(USERS_KEY, JSON.stringify(arr)); }
function getRemoved() { try { return JSON.parse(localStorage.getItem('rewear_removed')) || []; } catch { return []; } }
function isSold(id) { try { const s = JSON.parse(localStorage.getItem('rewear_sold_ids') || '[]'); return s.includes(String(id)); } catch { return false; } }
function fmt(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

function stageLabel(stage) {
  return ({ submitted: 'Awaiting pickup', picked: 'Picked up — heading to warehouse', warehouse: 'At warehouse — under review' })[stage || 'submitted'] || 'Awaiting pickup';
}

function showToast(msg) {
  const existing = document.getElementById('adminToast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'adminToast';
  toast.textContent = msg;
  Object.assign(toast.style, {
    position: 'fixed', bottom: '28px', left: '50%',
    transform: 'translateX(-50%)', background: 'var(--brown)',
    color: 'var(--bg)', padding: '12px 24px', borderRadius: '99px',
    fontSize: '13px', fontWeight: '500', zIndex: '9999',
    boxShadow: '0 8px 24px rgba(0,0,0,0.2)', transition: 'opacity 0.3s',
  });
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 2500);
}

function updateBadges() {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('pendingBadge',  getList('pending').length);
  set('approvedBadge', getList('approved').length);
  set('rejectedBadge', getList('rejected').length);
  set('usersBadge',    getUsers().length);
  const orders = JSON.parse(localStorage.getItem('rewear_orders') || '[]');
  set('ordersBadge', orders.length);
  const removedIds = getRemoved();
  const soldLive = [...baseProducts, ...getList('approved')].filter(p => isSold(p.id) && !removedIds.includes(String(p.id)));
  set('soldoutBadge', soldLive.length);
  const pending = getList('pending').length;
  set('statPending', pending);
  set('statTotal', [...baseProducts, ...getList('approved')].filter(p => !removedIds.includes(String(p.id))).length);
  set('statSellers', getUsers().filter(u => u.role === 'seller' || u.role === 'admin').length);
  set('statUsers', getUsers().length);
  set('statOrders', orders.length);
}

function renderProducts(container, products, tab) {
  if (!products.length) {
    container.innerHTML = `<div class="admin-empty"><span class="admin-empty-ico">${ICON.inbox}</span><h3>No ${tab} products</h3><p>${tab === 'pending' ? 'All submissions reviewed.' : 'Nothing here yet.'}</p></div>`;
    return;
  }
  container.innerHTML = `<div class="admin-grid">${products.map(p => `
    <div class="admin-card" data-id="${p.id}">
      <div class="admin-card-img" onclick="adminViewProduct('${p.id}','${tab}')">
        ${p.images?.[0] ? `<img src="${p.images[0]}" alt="${p.name}">` : `<div class="img-placeholder">${ICON.image}</div>`}
      </div>
      <div class="admin-card-info" onclick="adminViewProduct('${p.id}','${tab}')">
        <p class="admin-card-brand">${p.brand || '—'}</p>
        <p class="admin-card-name">${p.name}</p>
        <div class="admin-card-meta">
          <span class="admin-meta-tag">${fmt(p.price)}</span>
          <span class="admin-meta-tag">${p.gender || '—'}</span>
          <span class="admin-meta-tag">${p.condition || '—'}</span>
          ${p.size ? `<span class="admin-meta-tag">${p.size}</span>` : ''}
        </div>
        ${p.sellerName ? `<p class="admin-card-seller">By <strong>${p.sellerName}</strong> · ${p.sellerEmail || ''}</p>` : ''}
        ${tab === 'pending' ? `<p class="admin-card-stage"><span class="admin-stage-dot"></span>${stageLabel(p.stage)}</p>` : ''}
        ${tab !== 'pending' ? `<span class="admin-status-badge ${tab}">${tab === 'approved' ? 'Approved' : 'Rejected'}</span>` : ''}
        ${tab === 'approved' && p.featured ? `<span class="admin-featured-tag">${ICON.star} Featured</span>` : ''}
        ${tab === 'rejected' && p.rejectionReason ? `<p class="admin-reject-reason"><strong>Reason:</strong> ${p.rejectionReason}</p>` : ''}
      </div>
      <div class="admin-card-actions">
        ${tab === 'pending' ? `
          ${(p.stage === 'submitted') ? `<button class="admin-btn-stage" onclick="adminAdvanceStage('${p.id}')">${ICON.arrow}<span>Mark Picked Up</span></button>` : ''}
          ${(p.stage === 'picked') ? `<button class="admin-btn-stage" onclick="adminAdvanceStage('${p.id}')">${ICON.arrow}<span>At Warehouse</span></button>` : ''}
          <button class="admin-btn-approve" onclick="adminApprove('${p.id}')">${ICON.check}<span>Approve</span></button>
          <button class="admin-btn-reject"  onclick="adminReject('${p.id}')">${ICON.x}<span>Reject</span></button>
        ` : tab === 'approved' ? `
          <button class="admin-btn-feature${p.featured ? ' is-on' : ''}" onclick="adminToggleFeature('${p.id}')">${ICON.star}<span>${p.featured ? 'Featured' : 'Feature'}</span></button>
          <button class="admin-btn-takedown" onclick="adminTakeDown('${p.id}')">${ICON.trash}<span>Take Down</span></button>
          <button class="admin-btn-undo" onclick="adminUndo('${p.id}','${tab}')">${ICON.undo}<span>Re-review</span></button>
        ` : `
          <button class="admin-btn-undo" onclick="adminUndo('${p.id}','${tab}')">${ICON.undo}<span>Move to Pending</span></button>
        `}
      </div>
    </div>`).join('')}</div>`;
}

function renderUsers(container) {
  const users = getUsers();
  if (!users.length) {
    container.innerHTML = `<div class="admin-empty"><span class="admin-empty-ico">${ICON.inbox}</span><h3>No registered users</h3></div>`;
    return;
  }
  container.innerHTML = `<div class="admin-table-wrap"><table class="admin-table">
    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${users.map(u => {
      const role = u.role || 'buyer';
      const isAdmin = role === 'admin';
      return `<tr class="${u.suspended ? 'is-suspended' : ''}">
        <td><strong>${u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim()}</strong></td>
        <td>${u.email}</td>
        <td><span class="user-role-badge ${role}">${role}</span></td>
        <td>${u.joinedAt ? new Date(u.joinedAt).toLocaleDateString('en-IN') : '—'}</td>
        <td><span class="user-status ${u.suspended ? 'suspended' : 'active'}">${u.suspended ? 'Suspended' : 'Active'}</span></td>
        <td class="user-actions">${isAdmin ? '<span class="user-actions-na">Protected</span>' : `
          <select class="user-role-select" onchange="adminChangeRole('${u.email}', this.value)">
            <option value="buyer" ${role === 'buyer' ? 'selected' : ''}>Buyer</option>
            <option value="seller" ${role === 'seller' ? 'selected' : ''}>Seller</option>
          </select>
          <button class="user-suspend-btn ${u.suspended ? 'reactivate' : ''}" onclick="adminToggleSuspend('${u.email}')">${u.suspended ? 'Activate' : 'Suspend'}</button>`}
        </td>
      </tr>`;
    }).join('')}</tbody>
  </table></div>`;
}

function renderOrders(container) {
  const orders = JSON.parse(localStorage.getItem('rewear_orders') || '[]');
  if (!orders.length) {
    container.innerHTML = `<div class="admin-empty"><span class="admin-empty-ico">${ICON.inbox}</span><h3>No orders yet</h3></div>`;
    return;
  }
  container.innerHTML = `<div class="admin-orders">${orders.slice().reverse().map(o => {
    const a = o.address || {};
    const customer = `${a.firstName || ''} ${a.lastName || ''}`.trim() || 'Customer';
    const itemCount = (o.items || []).reduce((s, i) => s + (i.qty || 1), 0);
    return `<div class="admin-order-card">
      <div class="admin-order-head">
        <div><p class="admin-order-id">${o.id}</p><p class="admin-order-date">${o.date ? new Date(o.date).toLocaleDateString('en-IN') : ''} · ${itemCount} item${itemCount !== 1 ? 's' : ''}</p></div>
        <span class="admin-order-status">${o.status || 'Processing'}</span>
      </div>
      <div class="admin-order-items">${(o.items || []).map(i => `
        <div class="admin-order-item">
          <div class="admin-order-thumb">${i.image ? `<img src="${i.image}" alt="${i.name}">` : ''}</div>
          <div class="admin-order-item-info"><span class="admin-order-item-name">${i.name}</span><span class="admin-order-item-meta">Size ${i.size || '—'} · Qty ${i.qty || 1}</span></div>
          <span class="admin-order-item-price">${fmt((i.price || 0) * (i.qty || 1))}</span>
        </div>`).join('')}
      </div>
      <div class="admin-order-foot">
        <div class="admin-order-customer"><span class="admin-order-cust-name">${customer}</span>${a.city ? `<span>${a.city}</span>` : ''}</div>
        <div class="admin-order-total">Total <strong>${fmt(o.total)}</strong></div>
      </div>
    </div>`;
  }).join('')}</div>`;
}

function renderTab(tab) {
  const content  = document.getElementById('adminContent');
  const title    = document.getElementById('adminTabTitle');
  const subtitle = document.getElementById('adminTabSub');
  if (!content) return;
  const tabs = {
    pending:  { title: 'Pending Review',  sub: 'Products awaiting approval' },
    approved: { title: 'Approved',        sub: 'Products live on the store' },
    rejected: { title: 'Rejected',        sub: 'Products not approved' },
    users:    { title: 'Users',           sub: 'All registered accounts' },
    orders:   { title: 'Orders',          sub: 'All orders placed' },
  };
  if (title) title.textContent = tabs[tab]?.title || tab;
  if (subtitle) subtitle.textContent = tabs[tab]?.sub || '';
  if (tab === 'users') renderUsers(content);
  else if (tab === 'orders') renderOrders(content);
  else renderProducts(content, getList(tab), tab);
  updateBadges();
}

/* Global action handlers */
window.adminApprove = function(id) {
  const pending = getList('pending');
  const product = pending.find(p => String(p.id) === String(id));
  if (!product) return;
  const approved = getList('approved');
  product.approvedAt = new Date().toISOString();
  product.approved = true;
  product.status = 'approved';
  approved.push(product);
  setList('pending', pending.filter(p => String(p.id) !== String(id)));
  setList('approved', approved);
  renderTab('pending');
  showToast(`"${product.name}" approved`);
};

window.adminReject = function(id) {
  const reasons = ['Photos unclear', 'Price too high', 'Not as described', 'Poor condition', 'Prohibited item'];
  const overlay = document.createElement('div');
  overlay.className = 'admin-modal-overlay';
  overlay.id = 'rejectModalOverlay';
  overlay.innerHTML = `<div class="reject-modal">
    <h3 class="reject-modal-title">Reject listing</h3>
    <p class="reject-modal-sub">Give the seller a reason.</p>
    <div class="reject-chips">${reasons.map(r => `<button type="button" class="reject-chip" data-reason="${r}">${r}</button>`).join('')}</div>
    <textarea id="rejectReasonText" class="reject-textarea" placeholder="Add a note (optional)"></textarea>
    <div class="reject-modal-actions">
      <button type="button" class="reject-cancel" onclick="document.getElementById('rejectModalOverlay').remove();document.body.style.overflow=''">Cancel</button>
      <button type="button" class="reject-confirm" id="rejectConfirmBtn">Confirm Reject</button>
    </div>
  </div>`;
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => overlay.classList.add('open'));
  overlay.querySelectorAll('.reject-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      overlay.querySelectorAll('.reject-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      overlay.querySelector('#rejectReasonText').dataset.preset = chip.dataset.reason;
    });
  });
  overlay.querySelector('#rejectConfirmBtn').addEventListener('click', () => {
    const ta = overlay.querySelector('#rejectReasonText');
    const reason = [ta.dataset.preset || '', ta.value.trim()].filter(Boolean).join(' — ') || 'Did not meet listing guidelines';
    overlay.remove(); document.body.style.overflow = '';
    const pending = getList('pending');
    const product = pending.find(p => String(p.id) === String(id));
    if (!product) return;
    const rejected = getList('rejected');
    product.rejectedAt = new Date().toISOString();
    product.status = 'rejected';
    product.rejectionReason = reason;
    rejected.push(product);
    setList('pending', pending.filter(p => String(p.id) !== String(id)));
    setList('rejected', rejected);
    renderTab('pending');
    showToast(`"${product.name}" rejected`);
  });
  overlay.addEventListener('click', e => { if (e.target === overlay) { overlay.remove(); document.body.style.overflow = ''; } });
};

window.adminUndo = function(id, fromTab) {
  const list = getList(fromTab);
  const product = list.find(p => String(p.id) === String(id));
  if (!product) return;
  delete product.approvedAt; delete product.rejectedAt; delete product.approved;
  const pending = getList('pending');
  pending.push(product);
  setList(fromTab, list.filter(p => String(p.id) !== String(id)));
  setList('pending', pending);
  renderTab(fromTab);
  showToast(`"${product.name}" moved to pending`);
};

window.adminToggleFeature = function(id) {
  const approved = getList('approved');
  const product = approved.find(p => String(p.id) === String(id));
  if (!product) return;
  product.featured = !product.featured;
  setList('approved', approved);
  renderTab('approved');
  showToast(`"${product.name}" ${product.featured ? 'featured' : 'unfeatured'}`);
};

window.adminTakeDown = function(id) {
  const approved = getList('approved');
  const product = approved.find(p => String(p.id) === String(id));
  if (!product) return;
  const rejected = getList('rejected');
  product.status = 'rejected';
  product.rejectionReason = 'Removed by admin';
  rejected.push(product);
  setList('approved', approved.filter(p => String(p.id) !== String(id)));
  setList('rejected', rejected);
  renderTab('approved');
  showToast(`"${product.name}" taken down`);
};

window.adminAdvanceStage = function(id) {
  const pending = getList('pending');
  const p = pending.find(x => String(x.id) === String(id));
  if (!p) return;
  const next = { submitted: 'picked', picked: 'warehouse' };
  const cur = p.stage || 'submitted';
  if (!next[cur]) return;
  p.stage = next[cur];
  setList('pending', pending);
  renderTab('pending');
  showToast(p.stage === 'picked' ? `"${p.name}" marked picked up` : `"${p.name}" at warehouse`);
};

window.adminChangeRole = function(email, role) {
  const users = getUsers();
  const u = users.find(x => x.email === email);
  if (!u) return;
  u.role = role;
  if (role === 'seller') u.isSeller = true;
  setUsers(users);
  renderTab('users');
  showToast(`${u.name || email} set to ${role}`);
};

window.adminToggleSuspend = function(email) {
  const users = getUsers();
  const u = users.find(x => x.email === email);
  if (!u) return;
  u.suspended = !u.suspended;
  setUsers(users);
  renderTab('users');
  showToast(`${u.name || email} ${u.suspended ? 'suspended' : 'reactivated'}`);
};

window.adminViewProduct = function(id, tab) {
  const product = getList(tab).find(p => String(p.id) === String(id));
  if (!product) return;
  const imgs = (product.images || []).filter(Boolean);
  const overlay = document.createElement('div');
  overlay.className = 'admin-modal-overlay';
  overlay.id = 'adminModalOverlay';
  overlay.innerHTML = `<div class="admin-modal">
    <button class="admin-modal-close" onclick="document.getElementById('adminModalOverlay').remove();document.body.style.overflow=''">×</button>
    <div class="apm-body">
      <div class="apm-gallery">
        ${imgs.length ? `<div class="apm-main"><img id="apmMainImg" src="${imgs[0]}" alt="${product.name}"></div>
        ${imgs.length > 1 ? `<div class="apm-thumbs">${imgs.map((s, i) => `<img src="${s}" class="apm-thumb${i === 0 ? ' active' : ''}" onclick="document.getElementById('apmMainImg').src='${s}';document.querySelectorAll('.apm-thumb').forEach(t=>t.classList.remove('active'));this.classList.add('active')" alt="">`).join('')}</div>` : ''}` : `<div class="apm-noimg">${ICON.image}<small>No images</small></div>`}
      </div>
      <div class="apm-details">
        <p class="apm-brand">${product.brand || '—'}</p>
        <h2 class="apm-name">${product.name}</h2>
        <div class="apm-price"><span class="apm-price-now">${fmt(product.price)}</span>${product.originalPrice ? `<span class="apm-price-orig">${fmt(product.originalPrice)}</span>` : ''}</div>
        ${product.description ? `<p class="apm-desc">${product.description}</p>` : ''}
        <div class="apm-rows">
          ${product.gender ? `<div class="apm-row"><span class="apm-label">Gender</span><span class="apm-val">${product.gender}</span></div>` : ''}
          ${product.condition ? `<div class="apm-row"><span class="apm-label">Condition</span><span class="apm-val">${product.condition}</span></div>` : ''}
          ${product.size ? `<div class="apm-row"><span class="apm-label">Size</span><span class="apm-val">${product.size}</span></div>` : ''}
        </div>
        <div class="apm-actions">
          ${tab === 'pending' ? `
            <button class="admin-btn-approve" onclick="document.getElementById('adminModalOverlay').remove();document.body.style.overflow='';adminApprove('${id}')">${ICON.check} Approve</button>
            <button class="admin-btn-reject" onclick="document.getElementById('adminModalOverlay').remove();document.body.style.overflow='';adminReject('${id}')">${ICON.x} Reject</button>
          ` : `<button class="admin-btn-undo" onclick="document.getElementById('adminModalOverlay').remove();document.body.style.overflow='';adminUndo('${id}','${tab}')">${ICON.undo} Move to Pending</button>`}
        </div>
      </div>
    </div>
  </div>`;
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => overlay.classList.add('open'));
  overlay.addEventListener('click', e => { if (e.target === overlay) { overlay.remove(); document.body.style.overflow = ''; } });
};

export default function decorate(block) {
  const user = JSON.parse(localStorage.getItem('rewear_user') || 'null');
  if (!user || user.role !== 'admin') {
    block.innerHTML = `<div style="padding:60px;text-align:center"><h2>Access Denied</h2><p>Admin access required.</p><a href="/login" class="btn btn-primary" style="margin-top:20px;display:inline-block">Sign In</a></div>`;
    return;
  }

  block.innerHTML = `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <div class="admin-sidebar-logo">RE<span style="color:var(--terra)">:</span>WEAR Admin</div>
        <nav class="admin-nav">
          <button class="admin-nav-item active" data-tab="pending">Pending <span class="admin-nav-badge admin-nav-badge--green" id="pendingBadge">0</span></button>
          <button class="admin-nav-item" data-tab="approved">Approved <span class="admin-nav-badge" id="approvedBadge">0</span></button>
          <button class="admin-nav-item" data-tab="rejected">Rejected <span class="admin-nav-badge admin-nav-badge--red" id="rejectedBadge">0</span></button>
          <button class="admin-nav-item" data-tab="users">Users <span class="admin-nav-badge" id="usersBadge">0</span></button>
          <button class="admin-nav-item" data-tab="orders">Orders <span class="admin-nav-badge" id="ordersBadge">0</span></button>
        </nav>
        <div class="admin-stats">
          <div class="admin-stat"><span class="admin-stat-num" id="statTotal">0</span><span class="admin-stat-label">Live</span></div>
          <div class="admin-stat"><span class="admin-stat-num" id="statPending">0</span><span class="admin-stat-label">Pending</span></div>
          <div class="admin-stat"><span class="admin-stat-num" id="statSellers">0</span><span class="admin-stat-label">Sellers</span></div>
          <div class="admin-stat"><span class="admin-stat-num" id="statUsers">0</span><span class="admin-stat-label">Users</span></div>
          <div class="admin-stat"><span class="admin-stat-num" id="statOrders">0</span><span class="admin-stat-label">Orders</span></div>
        </div>
      </aside>
      <div class="admin-main">
        <div class="admin-topbar">
          <div>
            <h1 class="admin-title" id="adminTabTitle">Pending Review</h1>
            <p class="admin-subtitle" id="adminTabSub">Products awaiting approval</p>
          </div>
          <button class="admin-refresh-btn" id="adminRefresh">↻ Refresh</button>
        </div>
        <div id="adminContent"></div>
      </div>
    </div>`;

  block.querySelectorAll('.admin-nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      block.querySelectorAll('.admin-nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTab = btn.dataset.tab;
      renderTab(activeTab);
    });
  });

  block.querySelector('#adminRefresh').addEventListener('click', () => { renderTab(activeTab); updateBadges(); });

  fetch('/data/products.json').then(r => r.json()).then(arr => {
    baseProducts = Array.isArray(arr) ? arr : (arr.products || []);
    renderTab('pending');
  }).catch(() => renderTab('pending'));
}
