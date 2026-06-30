export default function decorate(block) {
  block.innerHTML = `
      <div class="purpose-card purpose-card--buy">
        <p class="purpose-eyebrow">For Buyers</p>
        <h2 class="purpose-title">Discover Pre-Loved<br><em>Fashion</em></h2>
        <p class="purpose-sub">Curated vintage, thrift, and contemporary pieces — all verified, all unique.</p>
        <a href="/browse" class="btn btn-primary purpose-btn">Browse Finds →</a>
      </div>
      <div class="purpose-divider"><span>or</span></div>
      <div class="purpose-card purpose-card--sell">
        <p class="purpose-eyebrow">For Sellers</p>
        <h2 class="purpose-title">Turn Your Wardrobe<br>Into <em>Cash</em></h2>
        <p class="purpose-sub">List your pre-loved pieces in minutes. Our team reviews every submission for quality.</p>
        <a href="/sell" class="btn btn-accent purpose-btn">Start Selling →</a>
      </div>
    `;
}
