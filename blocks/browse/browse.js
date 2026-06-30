import { loadProducts, buildProductCard, isSold } from '../../scripts/rewear-products.js';

export default async function decorate(block) {
  block.innerHTML = `
    <div class="browse-page">
      <div class="container">
        <div class="browse-filterbar">
          <div class="browse-filters-left" id="browseFilters"></div>
          <div class="browse-sort-wrap">
            <select id="browseSort" class="browse-sort-select">
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Best Discount</option>
            </select>
          </div>
        </div>
        <div class="browse-active-tags" id="activeFilterTags"></div>
        <div class="browse-grid" id="browseGrid">
          ${[...Array(8)].map(() => '<div class="browse-skeleton"></div>').join('')}
        </div>
        <div class="browse-empty is-hidden" id="browseEmpty">
          <h3>No pieces found</h3>
          <p>Try adjusting your filters or <a href="/browse">browse all</a>.</p>
        </div>
      </div>
    </div>
  `;

  const params = new URLSearchParams(window.location.search);
  const state = {
    gender: params.get('gender') || '',
    search: params.get('q') || '',
    brand: params.get('brand') || '',
    sort: 'newest',
    conditions: [],
    categories: [],
    sizes: [],
    priceMin: 0,
    priceMax: 99999,
  };

  const all = await loadProducts();
  renderFilters(block, all, state);
  render(block, all, state);

  block.querySelector('#browseSort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    render(block, all, state);
  });

  if (state.search) {
    block.querySelector('#browseSort').insertAdjacentHTML('beforebegin',
      `<span class="browse-search-label">Results for: <strong>${state.search}</strong></span>`);
  }
}

function render(block, all, state) {
  let products = [...all];
  if (state.gender) products = products.filter(p => p.gender === state.gender);
  if (state.search) {
    const q = state.search.toLowerCase();
    products = products.filter(p => [p.name, p.brand, p.description, ...(p.style||[])].join(' ').toLowerCase().includes(q));
  }
  if (state.brand) products = products.filter(p => (p.brand||'').toLowerCase() === state.brand.toLowerCase());
  if (state.conditions.length) products = products.filter(p => state.conditions.includes(p.condition));
  if (state.categories.length) products = products.filter(p => state.categories.includes(p.category) || state.categories.includes(p.collection_type));
  if (state.sizes.length) products = products.filter(p => state.sizes.includes(p.size));
  products = products.filter(p => p.price >= state.priceMin && p.price <= state.priceMax);

  if (state.sort === 'price-asc') products.sort((a,b) => a.price - b.price);
  else if (state.sort === 'price-desc') products.sort((a,b) => b.price - a.price);
  else if (state.sort === 'discount') products.sort((a,b) => {
    const da = a.originalPrice ? (a.originalPrice - a.price)/a.originalPrice : 0;
    const db = b.originalPrice ? (b.originalPrice - b.price)/b.originalPrice : 0;
    return db - da;
  });

  const grid = block.querySelector('#browseGrid');
  const empty = block.querySelector('#browseEmpty');
  const wl = JSON.parse(localStorage.getItem('rewear_wishlist') || '[]');

  if (!products.length) {
    grid.innerHTML = '';
    empty.classList.remove('is-hidden');
  } else {
    empty.classList.add('is-hidden');
    grid.innerHTML = products.map(p => buildProductCard(p, wl)).join('');
    initWishlistButtons(block);
  }
}

function initWishlistButtons(block) {
  block.querySelectorAll('.product-wishlist').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const user = localStorage.getItem('rewear_user');
      if (!user) { window.location.href = '/login'; return; }
      const id = btn.dataset.wl;
      let wl = JSON.parse(localStorage.getItem('rewear_wishlist') || '[]');
      if (wl.includes(id)) {
        wl = wl.filter(x => x !== id);
        btn.classList.remove('active');
        btn.textContent = '♡';
      } else {
        wl.push(id);
        btn.classList.add('active');
        btn.textContent = '♥';
      }
      localStorage.setItem('rewear_wishlist', JSON.stringify(wl));
    });
  });

  block.querySelectorAll('.product-card').forEach(card => {
    const id = card.dataset.id;
    card.querySelector('a')?.addEventListener('click', (e) => {
      if (e.target.closest('.product-wishlist')) { e.preventDefault(); return; }
    });
  });
}

function renderFilters(block, all, state) {
  const filtersEl = block.querySelector('#browseFilters');
  const conditions = [...new Set(all.map(p => p.condition).filter(Boolean))];
  const categories = [...new Set(all.map(p => p.category).filter(Boolean))];
  const sizes = [...new Set(all.map(p => p.size).filter(Boolean))];

  filtersEl.innerHTML = `
    <div class="filter-group">
      <label class="filter-label">Condition</label>
      <div class="filter-chips">
        ${conditions.map(c => `<label class="filter-chip"><input type="checkbox" value="${c}" data-group="conditions"/> ${c}</label>`).join('')}
      </div>
    </div>
    <div class="filter-group">
      <label class="filter-label">Category</label>
      <div class="filter-chips">
        ${categories.slice(0,6).map(c => `<label class="filter-chip"><input type="checkbox" value="${c}" data-group="categories"/> ${c}</label>`).join('')}
      </div>
    </div>
    <div class="filter-group">
      <label class="filter-label">Size</label>
      <div class="filter-chips">
        ${sizes.map(s => `<label class="filter-chip"><input type="checkbox" value="${s}" data-group="sizes"/> ${s}</label>`).join('')}
      </div>
    </div>
  `;

  filtersEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const group = cb.dataset.group;
      if (cb.checked) state[group].push(cb.value);
      else state[group] = state[group].filter(x => x !== cb.value);
      render(block, all, state);
    });
  });
}
