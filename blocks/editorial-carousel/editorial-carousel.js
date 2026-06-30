function resizeImg(url, w) {
  if (!url) return '';
  return url;
}

function isSold(id) {
  try { return (JSON.parse(localStorage.getItem('rewear_sold_ids') || '[]')).includes(String(id)); }
  catch { return false; }
}

async function loadProducts() {
  try {
    const r = await fetch('/data/products.json');
    const data = await r.json();
    return Array.isArray(data) ? data : (data.products || []);
  } catch { return []; }
}

function filterFeatured(arr) { return arr.filter(p => p.featured); }
function filterByGender(arr, g) { return arr.filter(p => p.gender === g); }

export function renderEditorialCarousel(containerId, products, label, browseUrl) {
  const container = document.getElementById(containerId);
  if (!container || !products.length) return;

  let base = products.slice();
  while (base.length < 4) base = base.concat(products);
  const N = base.length;
  const CLONES = 2;
  const REAL_START = CLONES;
  const list = [...base.slice(-CLONES), ...base, ...base.slice(0, CLONES)];

  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
  let active = REAL_START, animating = false;

  const slide = p => `
    <article class="ec-slide">
      <div class="ec-img-wrap">
        ${isSold(p.id) ? '<div class="sold-overlay"><span>Sold Out</span></div>' : ''}
        <img src="${resizeImg(p.images?.[0] || '', 600)}" alt="${p.name}" decoding="async" loading="lazy">
        <div class="ec-overlay">
          <span class="ec-overlay-eyebrow">${(p.brand || '').split('·')[0].trim()}</span>
          <span class="ec-overlay-title">${p.name}</span>
          <span class="ec-overlay-price">${fmt(p.price)}</span>
        </div>
      </div>
    </article>`;

  container.innerHTML = `
    <div class="ec-section">
      <div class="ec-header">
        <div class="ec-left-meta">
          <span class="ec-label-vert">${label.toUpperCase()}</span>
          <div class="ec-dots">
            ${base.map((_, i) => `<button class="ec-dot${i === 0 ? ' active' : ''}" data-real="${i}"></button>`).join('')}
          </div>
        </div>
        <div class="ec-viewport">
          <div class="ec-track">${list.map(slide).join('')}</div>
          <button class="ec-arrow ec-prev" aria-label="Previous">‹</button>
          <button class="ec-arrow ec-next" aria-label="Next">›</button>
        </div>
      </div>
      <div class="ec-footer"><a href="${browseUrl}" class="ec-discover">DISCOVER MORE →</a></div>
    </div>`;

  const viewport = container.querySelector('.ec-viewport');
  const track    = container.querySelector('.ec-track');
  const slides   = [...container.querySelectorAll('.ec-slide')];
  const dots     = [...container.querySelectorAll('.ec-dot')];

  const realOf = i => (((i - REAL_START) % N) + N) % N;

  function sizeSlides() {
    const w = viewport.clientWidth;
    const sw = Math.round(w * (w < 700 ? 0.66 : 0.40));
    slides.forEach(s => s.style.width = sw + 'px');
  }

  function center(animate) {
    track.style.transition = animate ? 'transform .55s cubic-bezier(.22,1,.36,1)' : 'none';
    const el = slides[active];
    const x = viewport.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2);
    track.style.transform = `translateX(${x}px)`;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === active));
    dots.forEach((d, i) => d.classList.toggle('active', i === realOf(active)));
  }

  function settle() {
    if (active < REAL_START)           { active += N; center(false); }
    else if (active >= REAL_START + N) { active -= N; center(false); }
    animating = false;
  }
  track.addEventListener('transitionend', e => { if (e.propertyName === 'transform') settle(); });

  function move(to) {
    if (animating) return;
    animating = true;
    active = to;
    center(true);
    setTimeout(() => { if (animating) settle(); }, 650);
  }

  container.querySelector('.ec-next').onclick = () => move(active + 1);
  container.querySelector('.ec-prev').onclick = () => move(active - 1);
  dots.forEach(d => d.onclick = () => move(REAL_START + (+d.dataset.real)));
  slides.forEach((s, i) => s.onclick = () => {
    if (i === active) location.href = `/product?id=${base[realOf(i)].id}`;
    else move(i);
  });

  let sx = 0;
  viewport.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  viewport.addEventListener('touchend', e => {
    const dx = sx - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 40) move(active + (dx > 0 ? 1 : -1));
  });

  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { sizeSlides(); center(false); }, 120); });
  sizeSlides();
  requestAnimationFrame(() => requestAnimationFrame(() => center(false)));
  window.addEventListener('load', () => { sizeSlides(); center(false); });
}

export default async function decorate(block) {
  const gender = block.dataset.gender;
  const title  = block.dataset.title;
  const link   = block.dataset.link || `/browse?gender=${gender}`;

  const wrapperId = `carousel-${gender}-${Math.random().toString(36).slice(2)}`;

  if (gender === 'men') block.classList.add('editorial-section--dark');
  block.innerHTML = `
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">${title}</h2>
        <a href="${link}" class="see-more">see more</a>
      </div>
      <div id="${wrapperId}"></div>
    </div>`;

  const all = await loadProducts();
  let products = filterFeatured(filterByGender(all, gender));
  if (products.length < 3) products = filterByGender(all, gender);
  products = products.slice(0, gender === 'kids' ? 8 : 5);

  if (products.length) renderEditorialCarousel(wrapperId, products, title, link);
}
