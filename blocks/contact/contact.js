export default function decorate(block) {
  block.innerHTML = `
    <div class="contact-page container">
      <div class="contact-layout">
        <div class="contact-info">
          <h1 class="contact-title">Get in Touch</h1>
          <p class="contact-sub">Have a question, feedback, or need help with your order? We're here for you.</p>
          <div class="contact-details">
            <div class="contact-detail-item">
              <span class="contact-detail-icon">📧</span>
              <div><strong>Email</strong><p>support@rewear.in</p></div>
            </div>
            <div class="contact-detail-item">
              <span class="contact-detail-icon">💬</span>
              <div><strong>Response Time</strong><p>Within 24 hours on business days</p></div>
            </div>
            <div class="contact-detail-item">
              <span class="contact-detail-icon">📦</span>
              <div><strong>Order Issues</strong><p>Please include your Order ID for faster resolution</p></div>
            </div>
          </div>
        </div>
        <div class="contact-form-wrap">
          <div id="contactSuccess" class="contact-success is-hidden">
            <div class="contact-success-icon">✓</div>
            <h3>Message Sent!</h3>
            <p>We'll get back to you within 24 hours.</p>
          </div>
          <form class="contact-form" id="contactForm" novalidate>
            <div class="contact-field">
              <label for="cName">Your Name</label>
              <input type="text" id="cName" placeholder="Priya Singh" required/>
            </div>
            <div class="contact-field">
              <label for="cEmail">Email Address</label>
              <input type="email" id="cEmail" placeholder="you@example.com" required/>
            </div>
            <div class="contact-field">
              <label for="cSubject">Subject</label>
              <select id="cSubject">
                <option value="">Select a topic</option>
                <option value="order">Order Issue</option>
                <option value="return">Return / Refund</option>
                <option value="seller">Seller Support</option>
                <option value="general">General Enquiry</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="contact-field">
              <label for="cMessage">Message</label>
              <textarea id="cMessage" rows="5" placeholder="Describe your issue or question…" required></textarea>
            </div>
            <button type="submit" class="btn btn-primary contact-submit">Send Message</button>
          </form>
        </div>
      </div>
    </div>
  `;

  block.querySelector('#contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = block.querySelector('#cName').value.trim();
    const email = block.querySelector('#cEmail').value.trim();
    const msg = block.querySelector('#cMessage').value.trim();
    if (!name || !email || !msg) { alert('Please fill all required fields.'); return; }
    block.querySelector('#contactForm').style.display = 'none';
    block.querySelector('#contactSuccess').classList.remove('is-hidden');
  });
}
