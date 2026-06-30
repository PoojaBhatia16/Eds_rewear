const STAR = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.3 6.8.6-5.1 4.5 1.5 6.7L12 17.3 5.9 20.6l1.5-6.7L2.3 8.9l6.8-.6z"/></svg>`;
const CHECK = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
const STARS = STAR.repeat(5);

const reviews = [
  { initial: 'A', name: 'Aisha R.',  tag: 'Verified Buyer',  text: '&ldquo;Found a vintage Levi&rsquo;s jacket in better shape than described. Smooth, fast, and packaged with care.&rdquo;' },
  { initial: 'K', name: 'Karan M.', tag: 'Verified Buyer',  text: '&ldquo;Love that every piece is hand-checked before it&rsquo;s listed. No surprises &mdash; just great finds.&rdquo;' },
  { initial: 'N', name: 'Neha S.',  tag: 'Verified Seller', text: '&ldquo;Listed three pieces from my closet in a week. The whole selling flow is genuinely simple.&rdquo;' },
  { initial: 'P', name: 'Priya T.', tag: 'Verified Buyer',  text: '&ldquo;A one-of-a-kind co-ord at half the retail price. My new favourite way to shop.&rdquo;' },
];

export default function decorate(block) {
  block.innerHTML = `
    <div class="container">
        <div class="reviews-head">
          <div>
            <span class="reviews-kicker">What our community says</span>
            <h2 class="reviews-title">Loved by <em>conscious shoppers</em></h2>
          </div>
          <a href="/browse" class="reviews-cta">Browse finds &rarr;</a>
        </div>
        <div class="reviews-grid">
          ${reviews.map(r => `
            <article class="review-card">
              <div class="review-stars">${STARS}</div>
              <p class="review-text">${r.text}</p>
              <div class="review-author">
                <span class="review-avatar">${r.initial}</span>
                <div>
                  <p class="review-name">${r.name}</p>
                  <p class="review-tag">${CHECK} ${r.tag}</p>
                </div>
              </div>
            </article>`).join('')}
        </div>
        <div class="reviews-trust">
          <span class="trust-pill">Hand-checked listings</span>
          <span class="trust-pill">Admin-verified sellers</span>
          <span class="trust-pill">One-of-a-kind pieces</span>
          <span class="trust-pill">Free delivery over &#8377;999</span>
        </div>
      </div>
    </div>`;
}
