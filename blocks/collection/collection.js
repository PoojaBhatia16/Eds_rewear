import { loadProducts, resizeImg } from '../../scripts/rewear-products.js';

export default async function decorate(block) {
  block.innerHTML = '<div class="container"><div class="browse-skeleton" style="height:400px;border-radius:16px;"></div></div>';
  const all = await loadProducts();

  const sets = {
    festive:  { label: 'Festive Edit', desc: 'Ethnic & occasion wear for every celebration', bg: 'collection-card-bg--festive', tag: 'Season Picks' },
    budget:   { label: 'Under ₹999', desc: 'Premium thrift, budget-friendly prices', bg: 'collection-card-bg--budget', tag: 'Great Value' },
    campus:   { label: 'Campus Casual', desc: 'Everyday cool for campus and beyond', bg: 'collection-card-bg--campus', tag: 'Student Faves' },
    designer: { label: 'Designer Labels', desc: 'Luxury brands at thrift prices', bg: 'collection-card-bg--designer', tag: 'Exclusive' },
    kids:     { label: 'Little Ones', desc: 'Adorable picks for kids of all ages', bg: 'collection-card-bg--kids', tag: 'Kids' },
  };

  const filterFns = {
    festive: p => ['festive','ethnic','occasion','wedding','party'].some(kw => JSON.stringify(p).toLowerCase().includes(kw)),
    budget: p => (p.price || 0) <= 999,
    campus: p => p.collection_type === 'tops' || ['campus','casual','streetwear'].some(kw => JSON.stringify(p).toLowerCase().includes(kw)),
    designer: p => ['designer','luxury','premium','label'].some(kw => JSON.stringify(p).toLowerCase().includes(kw)),
    kids: p => p.gender === 'kids',
  };

  const brandMap = {};
  all.forEach(p => {
    const b = (p.brand || 'Other').trim();
    if (!brandMap[b]) brandMap[b] = { name: b, count: 0 };
    brandMap[b].count++;
  });
  const brands = Object.values(brandMap).sort((a, b) => b.count - a.count);

  block.innerHTML = `
    <div class="container">
      <div class="collection-header">
        <p class="collection-header-eyebrow">Our Edits</p>
        <h1 class="collection-header-title">Discover</h1>
        <p class="collection-header-sub">Curated collections for every style and occasion.</p>
      </div>
      <div class="collections-section">
        <div class="collections-grid">
          ${Object.entries(sets).map(([key, meta]) => {
            const items = all.filter(filterFns[key]);
            const imgs = items.flatMap(p => (p.images||[]).slice(0,1)).slice(0,5);
            const count = items.length;
            return `
              <a href="/browse?style=${key}" class="collection-card">
                <div class="collection-card-bg ${meta.bg}"></div>
                <div class="collection-card-imgs" id="imgs-${key}">
                  ${imgs.map((src,i) => `<img class="cimg${i===0?' active':''}" src="${resizeImg(src,600)}" alt="" loading="lazy"/>`).join('')}
                </div>
                <div class="collection-card-overlay"></div>
                <span class="collection-card-count" id="count-${key}">${count} item${count!==1?'s':''}</span>
                <div class="collection-card-content">
                  <span class="collection-tag">${meta.tag}</span>
                  <h2 class="collection-name">${meta.label}</h2>
                  <p class="collection-desc">${meta.desc}</p>
                  <span class="collection-cta">Shop now →</span>
                </div>
              </a>`;
          }).join('')}
        </div>
      </div>
      <div class="trust-bar">
        <div class="container trust-items">
          <div class="trust-item"><span class="trust-num">${all.length}+</span><span class="trust-label">Pieces</span></div>
          <div class="trust-divider"></div>
          <div class="trust-item"><span class="trust-num">${brands.length}</span><span class="trust-label">Brands</span></div>
          <div class="trust-divider"></div>
          <div class="trust-item"><span class="trust-num">4.8★</span><span class="trust-label">Rating</span></div>
          <div class="trust-divider"></div>
          <div class="trust-item"><span class="trust-num">Free</span><span class="trust-label">Returns</span></div>
        </div>
      </div>
      <div style="padding:56px 0;">
        <div class="shop-section-title-row shop-section-title-row--mt">
          <h2 class="shop-section-title">Shop by Brand <span class="brands-count-pill" id="brandsCount">${brands.length} brands</span></h2>
        </div>
        <div class="brands-grid" id="brandsGrid">
          ${brands.slice(0,12).map(b => {
            const slug = b.name.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'');
            return `<a href="/browse?brand=${encodeURIComponent(b.name)}" class="brand-tile">
              <div class="brand-tile-logo">
                <img src="/images/brands/${slug}.webp" alt="${b.name}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"/>
                <span class="brand-tile-fallback">${b.name}</span>
              </div>
              <span class="brand-tile-count">${b.count} piece${b.count!==1?'s':''}</span>
            </a>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  Object.keys(sets).forEach(key => {
    const box = block.querySelector(`#imgs-${key}`);
    if (!box) return;
    const imgs = box.querySelectorAll('.cimg');
    if (imgs.length <= 1) return;
    let idx = 0;
    setInterval(() => {
      imgs[idx].classList.remove('active');
      idx = (idx + 1) % imgs.length;
      imgs[idx].classList.add('active');
    }, 2600 + Math.random() * 900);
  });
}
