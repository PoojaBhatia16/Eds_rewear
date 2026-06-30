export default function decorate(block) {
  const faqs = [
    { q: 'How does RE:WEAR verify product quality?', a: 'Every listing is reviewed by our admin team before going live. We check photos, condition descriptions, and seller history to ensure accuracy.' },
    { q: 'What is your return policy?', a: 'We offer a 7-day return window for items that significantly differ from their description. Contact our support team to initiate a return.' },
    { q: 'How long does delivery take?', a: 'Standard delivery takes 5-7 business days. Express delivery (2-3 days) is available at a small additional charge.' },
    { q: 'How do I sell on RE:WEAR?', a: 'Create an account, navigate to Sell, and submit your listing. Our team reviews it within 24-48 hours. Once approved, it goes live!' },
    { q: 'Are payments secure?', a: 'Yes. All payments are processed through industry-standard secure channels. We support UPI, cards, net banking, and COD.' },
    { q: 'Can I negotiate prices?', a: 'Currently, prices are set by sellers and are non-negotiable. We do offer promo codes — subscribe to our newsletter for exclusive deals.' },
    { q: 'What happens if an item is misrepresented?', a: 'If you receive an item that does not match its description, reach out within 7 days. We will mediate and arrange a full refund if verified.' },
    { q: 'How do seller payouts work?', a: 'Once your item sells and the buyer confirms receipt, your payout is processed within 5-7 business days to your registered bank account.' },
  ];

  block.innerHTML = `
    <div class="faq-page container">
      <div class="faq-header">
        <h1 class="faq-title">Frequently Asked Questions</h1>
        <p class="faq-subtitle">Everything you need to know about buying and selling on RE:WEAR.</p>
      </div>
      <div class="faq-list">
        ${faqs.map((f, i) => `
          <div class="faq-item" data-idx="${i}">
            <button class="faq-q" aria-expanded="false">
              ${f.q}
              <svg class="faq-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div class="faq-a"><p>${f.a}</p></div>
          </div>`).join('')}
      </div>
      <div class="faq-contact">
        <h3>Still have questions?</h3>
        <p>Our team is here to help. <a href="/contact">Contact us</a> and we'll get back to you within 24 hours.</p>
      </div>
    </div>
  `;

  block.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const open = item.classList.contains('open');
      block.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      block.querySelectorAll('.faq-q').forEach(b => b.setAttribute('aria-expanded', 'false'));
      if (!open) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
