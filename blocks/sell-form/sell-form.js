import { getCurrentUser } from '../../scripts/rewear-products.js';

export default function decorate(block) {
  const user = getCurrentUser();
  if (!user) { window.location.href = '/login?redirect=/sell'; return; }

  if (user.role === 'buyer') {
    renderOnboarding(block, user);
  } else {
    renderDashboard(block, user);
  }
}

function renderOnboarding(block, user) {
  block.innerHTML = `
    <div class="sell-page container">
      <div class="onboarding-wrap">
        <div class="onboarding-header">
          <h1 class="sell-page-title">Start Selling on RE:WEAR</h1>
          <p class="sell-subtitle">Turn your wardrobe into earnings. Free listings, curated reach, fast payouts.</p>
        </div>
        <div class="onboarding-perks">
          <div class="perk-card"><span class="perk-icon">🏷</span><h3>Free Listings</h3><p>No charge to list your items. Only pay when you sell.</p></div>
          <div class="perk-card"><span class="perk-icon">✓</span><h3>Quality Badge</h3><p>Verified listings build trust and sell faster.</p></div>
          <div class="perk-card"><span class="perk-icon">💳</span><h3>Fast Payouts</h3><p>Get paid within 5-7 days of successful delivery.</p></div>
          <div class="perk-card"><span class="perk-icon">📦</span><h3>We Handle Logistics</h3><p>Our logistics partners pick up from you.</p></div>
        </div>
        <div class="onboarding-form">
          <h2 class="onboarding-form-title">Become a Seller</h2>
          <form id="onboardingForm">
            <div class="form-group">
              <div class="form-field-wrap"><label class="form-field-label">Full Name</label>
              <input class="form-input" type="text" id="sName" value="${user.name || ''}" required/></div>
            </div>
            <div class="form-group">
              <div class="form-field-wrap"><label class="form-field-label">Phone Number</label>
              <input class="form-input" type="tel" id="sPhone" placeholder="9876543210" required/></div>
            </div>
            <div class="form-group">
              <div class="form-field-wrap"><label class="form-field-label">City</label>
              <input class="form-input" type="text" id="sCity" placeholder="Mumbai" required/></div>
            </div>
            <div class="form-group">
              <div class="form-field-wrap"><label class="form-field-label">UPI ID (for payouts)</label>
              <input class="form-input" type="text" id="sUpi" placeholder="yourname@upi"/></div>
            </div>
            <button type="submit" class="auth-submit">Register as Seller</button>
          </form>
        </div>
      </div>
    </div>
  `;

  block.querySelector('#onboardingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const updated = { ...user, role: 'seller', phone: block.querySelector('#sPhone').value, city: block.querySelector('#sCity').value, upi: block.querySelector('#sUpi').value };
    localStorage.setItem('rewear_user', JSON.stringify(updated));
    const users = JSON.parse(localStorage.getItem('rewear_users') || '[]');
    const idx = users.findIndex(u => u.id === user.id);
    if (idx !== -1) users[idx] = updated;
    localStorage.setItem('rewear_users', JSON.stringify(users));
    renderDashboard(block, updated);
  });
}

function renderDashboard(block, user) {
  const listings = JSON.parse(localStorage.getItem('rewear_approved_products') || '[]')
    .filter(p => p.sellerEmail === user.email || String(p.sellerId) === String(user.id));
  const pending = JSON.parse(localStorage.getItem('rewear_pending_products') || '[]')
    .filter(p => p.sellerEmail === user.email || String(p.sellerId) === String(user.id));

  block.innerHTML = `
    <div class="sell-page container">
      <div class="dashboard-header">
        <div><h1 class="sell-page-title">Seller Dashboard</h1><p class="sell-subtitle">Welcome back, ${user.name || user.email}!</p></div>
        <button class="btn btn-primary" id="addListingBtn">+ Add Listing</button>
      </div>
      <div class="dashboard-stats">
        <div class="stat-card"><span class="stat-num">${listings.length + pending.length}</span><span class="stat-label">Total Listings</span></div>
        <div class="stat-card"><span class="stat-num">${listings.length}</span><span class="stat-label">Approved</span></div>
        <div class="stat-card"><span class="stat-num">${pending.length}</span><span class="stat-label">Pending Review</span></div>
      </div>
      <div id="listingsArea">
        ${!listings.length && !pending.length ? `
          <div class="sell-empty"><p>No listings yet. <button class="btn btn-accent" id="addListingEmpty" style="margin-left:8px">Add your first listing</button></p></div>
        ` : `
          ${pending.length ? `<h3 class="dashboard-section-title">Pending Review</h3>
            <div class="listings-grid">${pending.map(p => listingCardHTML(p, 'pending')).join('')}</div>` : ''}
          ${listings.length ? `<h3 class="dashboard-section-title">Approved Listings</h3>
            <div class="listings-grid">${listings.map(p => listingCardHTML(p, 'approved')).join('')}</div>` : ''}
        `}
      </div>
      <div id="addListingForm" class="add-listing-form is-hidden">
        ${renderAddForm()}
      </div>
    </div>
  `;

  const toggleForm = () => {
    block.querySelector('#addListingForm').classList.toggle('is-hidden');
    block.querySelector('#listingsArea').classList.toggle('is-hidden');
  };

  block.querySelector('#addListingBtn').addEventListener('click', toggleForm);
  block.querySelector('#addListingEmpty')?.addEventListener('click', toggleForm);

  block.querySelector('#cancelListing')?.addEventListener('click', toggleForm);
  block.querySelector('#submitListing')?.addEventListener('click', () => submitListing(block, user, toggleForm));
}

function renderAddForm() {
  const categories = ['clothes','shoes','accessories','bags'];
  const sizes = ['XS','S','M','L','XL','XXL','Free Size','28','30','32','34','36','38','40'];
  const conditions = ['Excellent','Good','Fair'];
  return `
    <div class="sell-form-wrap">
      <h2 class="sell-form-title">Add New Listing</h2>
      <div class="sell-form">
        <div class="form-group"><div class="form-field-wrap"><label class="form-field-label">Product Name *</label><input class="form-input" type="text" id="lName" placeholder="e.g. Vintage Levi's 501 Jeans" required/></div></div>
        <div class="form-group"><div class="form-field-wrap"><label class="form-field-label">Brand *</label><input class="form-input" type="text" id="lBrand" placeholder="e.g. Levi's" required/></div></div>
        <div class="form-row-two">
          <div class="form-group"><div class="form-field-wrap"><label class="form-field-label">Price (₹) *</label><input class="form-input" type="number" id="lPrice" placeholder="999" min="1" required/></div></div>
          <div class="form-group"><div class="form-field-wrap"><label class="form-field-label">Original Price (₹)</label><input class="form-input" type="number" id="lOrigPrice" placeholder="2999" min="1"/></div></div>
        </div>
        <div class="form-row-two">
          <div class="form-group"><div class="form-field-wrap"><label class="form-field-label">Category *</label>
            <select class="form-input" id="lCategory"><option value="">Select…</option>${categories.map(c=>`<option>${c}</option>`).join('')}</select>
          </div></div>
          <div class="form-group"><div class="form-field-wrap"><label class="form-field-label">Gender *</label>
            <select class="form-input" id="lGender"><option value="">Select…</option><option>women</option><option>men</option><option>unisex</option><option>kids</option></select>
          </div></div>
        </div>
        <div class="form-group"><label class="form-field-label" style="font-size:11px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--brown-mid);display:block;margin-bottom:8px;">Size</label>
          <div class="size-chips">${sizes.map(s=>`<button type="button" class="size-chip" data-size="${s}">${s}</button>`).join('')}</div>
        </div>
        <div class="form-group"><div class="form-field-wrap"><label class="form-field-label">Condition *</label>
          <select class="form-input" id="lCondition"><option value="">Select…</option>${conditions.map(c=>`<option>${c}</option>`).join('')}</select>
        </div></div>
        <div class="form-group"><div class="form-field-wrap"><label class="form-field-label">Description</label>
          <textarea class="form-input" id="lDesc" rows="4" placeholder="Describe the item, its history, any flaws…" style="height:auto;padding-top:12px;padding-bottom:12px;"></textarea>
        </div></div>
        <div class="form-group"><div class="form-field-wrap"><label class="form-field-label">Image URL (main image)</label>
          <input class="form-input" type="url" id="lImage" placeholder="https://…" /></div>
        </div>
        <div class="sell-form-actions">
          <button type="button" class="btn btn-secondary" id="cancelListing">Cancel</button>
          <button type="button" class="btn btn-primary" id="submitListing">Submit for Review</button>
        </div>
      </div>
    </div>
  `;
}

function submitListing(block, user, toggleForm) {
  const name = block.querySelector('#lName').value.trim();
  const brand = block.querySelector('#lBrand').value.trim();
  const price = parseInt(block.querySelector('#lPrice').value);
  const origPrice = parseInt(block.querySelector('#lOrigPrice').value) || null;
  const category = block.querySelector('#lCategory').value;
  const gender = block.querySelector('#lGender').value;
  const condition = block.querySelector('#lCondition').value;
  const desc = block.querySelector('#lDesc').value.trim();
  const image = block.querySelector('#lImage').value.trim();
  const sizeChip = block.querySelector('.size-chip.selected');
  const size = sizeChip ? sizeChip.dataset.size : '';

  if (!name || !brand || !price || !category || !gender || !condition) {
    alert('Please fill all required fields.');
    return;
  }

  const product = {
    id: 'seller-' + Date.now(),
    name, brand, price, originalPrice: origPrice, category, gender, condition, description: desc, size,
    images: image ? [image] : [],
    sellerId: user.id, sellerEmail: user.email,
    status: 'pending', submittedAt: new Date().toISOString(),
  };

  const pending = JSON.parse(localStorage.getItem('rewear_pending_products') || '[]');
  pending.push(product);
  localStorage.setItem('rewear_pending_products', JSON.stringify(pending));

  alert('Listing submitted for review! You will be notified within 24-48 hours.');
  toggleForm();
  renderDashboard(block, user);
}

function listingCardHTML(p, status) {
  const img = (p.images||[])[0] || '';
  const statusColor = status === 'approved' ? '#3B6D11' : '#BA7517';
  return `
    <div class="listing-card">
      ${img ? `<img class="listing-card-img" src="${img}" alt="${p.name}" loading="lazy"/>` : '<div class="listing-card-img" style="background:var(--bg-dark);"></div>'}
      <div class="listing-card-body">
        <p class="listing-card-brand">${p.brand||''}</p>
        <p class="listing-card-name">${p.name}</p>
        <p class="listing-card-price">₹${p.price?.toLocaleString('en-IN')}</p>
        <span class="listing-card-status" style="color:${statusColor};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;">${status}</span>
      </div>
    </div>`;
}
