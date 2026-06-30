export default function decorate(block) {
  /* The block div itself has class "hero" — we just render the inner grid */
  block.style.cssText = 'display:block; overflow:hidden; padding: 60px 0 40px;';
  block.innerHTML = `
    <div class="container">
      <div class="hero-grid">
        <div class="hero-left">
          <p class="hero-eyebrow">Buy &amp; Sell · Pre-Loved · Conscious</p>
          <h1 class="hero-title">Give Clothes<br>a <em>Second Life</em></h1>
          <p class="hero-sub">RE:WEAR is a curated thrift marketplace. Discover pre-loved fashion, or sell pieces you no longer wear.</p>
          <a href="/browse" class="btn btn-primary hero-cta">Shop Now</a>
        </div>
        <div class="hero-center">
          <div class="hero-model-wrap">
            <img src="/images/hero/katsiaryna-endruszkiewicz-BteCp6aq4GI-unsplash.jpg"
              alt="Model wearing curated vintage fashion" class="hero-model"
              fetchpriority="high" decoding="async" width="800" height="1040">
            <div class="hero-blob"></div>
          </div>
        </div>
        <div class="hero-right">
          <div class="hero-info">
            <p class="hero-info-text">One-of-a-kind pieces with a story, ready to be yours.</p>
          </div>
          <div class="hero-thumb">
            <img src="/images/hero/liligance-zfJk1uk8LWo-unsplash.jpg" alt="New arrival piece" loading="lazy" decoding="async" width="600" height="400">
            <div class="hero-thumb-overlay">New Arrival</div>
          </div>
          <div class="hero-curated">
            <strong>Curated Vintage &amp;</strong>
            <strong>Thrift Finds, Just For You!</strong>
          </div>
        </div>
      </div>
    </div>`;
}
