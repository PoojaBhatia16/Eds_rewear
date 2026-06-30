export default function decorate(block) {
  const steps = [
    { icon: '🔍', title: 'Browse & Discover', desc: 'Explore thousands of pre-loved pieces curated for quality. Use filters to find exactly what you want.' },
    { icon: '🛍', title: 'Add to Bag', desc: 'Found something you love? Add it to your bag. Each piece is one-of-a-kind, so act fast!' },
    { icon: '🔒', title: 'Secure Checkout', desc: 'Pay safely via UPI, cards, or cash on delivery. Your payment info is always protected.' },
    { icon: '📦', title: 'Fast Delivery', desc: 'Your order is carefully packaged and delivered to your door in 5-7 business days.' },
  ];

  const sellingSteps = [
    { icon: '📸', title: 'List Your Pieces', desc: 'Upload clear photos and set your price. Our team reviews every listing for quality.' },
    { icon: '✓', title: 'Get Approved', desc: 'Once approved, your listing goes live and starts getting views immediately.' },
    { icon: '💰', title: 'Make a Sale', desc: 'When someone buys, we notify you. Pack and hand over to our logistics partner.' },
    { icon: '💳', title: 'Receive Payment', desc: 'Get paid directly to your bank account within 5-7 business days of delivery.' },
  ];

  block.innerHTML = `
    <div class="hiw-page container">
      <div class="hiw-header">
        <h1 class="hiw-title">How RE:WEAR Works</h1>
        <p class="hiw-sub">Whether you're buying or selling, we've made the process simple and transparent.</p>
      </div>
      <div class="hiw-section">
        <div class="hiw-section-label">
          <span class="hiw-eyebrow">For Buyers</span>
          <h2 class="hiw-section-title">Shop pre-loved fashion in 4 easy steps</h2>
        </div>
        <div class="hiw-steps">
          ${steps.map((s, i) => `
            <div class="hiw-step">
              <div class="hiw-step-num">${i + 1}</div>
              <div class="hiw-step-icon">${s.icon}</div>
              <h3 class="hiw-step-title">${s.title}</h3>
              <p class="hiw-step-desc">${s.desc}</p>
            </div>`).join('')}
        </div>
        <div class="hiw-cta"><a href="/browse" class="btn btn-primary">Start Shopping</a></div>
      </div>
      <div class="hiw-divider"></div>
      <div class="hiw-section">
        <div class="hiw-section-label">
          <span class="hiw-eyebrow">For Sellers</span>
          <h2 class="hiw-section-title">Turn your wardrobe into earnings</h2>
        </div>
        <div class="hiw-steps">
          ${sellingSteps.map((s, i) => `
            <div class="hiw-step">
              <div class="hiw-step-num">${i + 1}</div>
              <div class="hiw-step-icon">${s.icon}</div>
              <h3 class="hiw-step-title">${s.title}</h3>
              <p class="hiw-step-desc">${s.desc}</p>
            </div>`).join('')}
        </div>
        <div class="hiw-cta"><a href="/sell" class="btn btn-accent">Start Selling</a></div>
      </div>
    </div>
  `;
}
