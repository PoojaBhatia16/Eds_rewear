export default function decorate(block) {
  const mode = block.dataset.mode || (window.location.pathname.includes('signup') ? 'signup' : 'login');
  seedAdmin();
  if (localStorage.getItem('rewear_user')) { window.location.href = '/'; return; }

  block.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-left-col">
          <span class="brand-eyebrow">RE:WEAR</span>
          <a href="/" class="auth-card-logo">RE<span>:</span>WEAR</a>
          <h1 class="auth-left-headline">Fashion that <em>lives on</em></h1>
          <p class="auth-left-tagline">India's curated marketplace for pre-loved fashion. Buy and sell with confidence.</p>
          <div class="auth-care">
            <div class="auth-care-row"><b>✦</b> Verified quality on every piece</div>
            <div class="auth-care-row"><b>✦</b> Secure payments & easy returns</div>
            <div class="auth-care-row"><b>✦</b> 2,000+ curated listings</div>
          </div>
        </div>
        <div class="auth-right-col">
          <div class="auth-tabs">
            <a href="/login" class="auth-tab${mode === 'login' ? ' active' : ''}">Sign In</a>
            <a href="/signup" class="auth-tab${mode === 'signup' ? ' active' : ''}">Create Account</a>
          </div>
          ${mode === 'login' ? renderLoginForm() : renderSignupForm()}
        </div>
      </div>
    </div>
  `;

  if (mode === 'login') initLoginForm(block);
  else initSignupForm(block);
}

function renderLoginForm() {
  return `
    <div class="auth-card-heading"><h1>Welcome back</h1><p>Sign in to your RE:WEAR account</p></div>
    <div id="loginError" class="form-banner-error" style="display:none"></div>
    <form class="auth-form" id="loginForm" novalidate>
      <div class="form-group">
        <div class="form-field-wrap">
          <label class="form-field-label" for="loginEmail">Email</label>
          <input class="form-input" type="email" id="loginEmail" placeholder="you@example.com" autocomplete="email"/>
        </div>
        <span class="form-error" id="loginEmailErr"></span>
      </div>
      <div class="form-group">
        <div class="form-field-wrap">
          <label class="form-field-label" for="loginPw">Password</label>
          <input class="form-input" type="password" id="loginPw" placeholder="Your password" autocomplete="current-password"/>
        </div>
        <span class="form-error" id="loginPwErr"></span>
      </div>
      <div class="form-row-between">
        <label class="form-checkbox"><input type="checkbox" id="loginRemember"/> Remember me</label>
        <a href="#" class="form-link">Forgot password?</a>
      </div>
      <button type="submit" class="auth-submit">Sign In</button>
    </form>
    <div class="auth-form-footer">Don't have an account? <a href="/signup">Sign Up</a></div>
  `;
}

function renderSignupForm() {
  return `
    <div class="auth-card-heading"><h1>Join RE:WEAR</h1><p>Create your free account</p></div>
    <div id="signupError" class="form-banner-error" style="display:none"></div>
    <form class="auth-form" id="signupForm" novalidate>
      <div class="form-row-two">
        <div class="form-group">
          <div class="form-field-wrap">
            <label class="form-field-label" for="signupFirst">First Name</label>
            <input class="form-input" type="text" id="signupFirst" placeholder="Priya"/>
          </div>
          <span class="form-error" id="signupFirstErr"></span>
        </div>
        <div class="form-group">
          <div class="form-field-wrap">
            <label class="form-field-label" for="signupLast">Last Name</label>
            <input class="form-input" type="text" id="signupLast" placeholder="Singh"/>
          </div>
          <span class="form-error" id="signupLastErr"></span>
        </div>
      </div>
      <div class="form-group">
        <div class="form-field-wrap">
          <label class="form-field-label" for="signupEmail">Email</label>
          <input class="form-input" type="email" id="signupEmail" placeholder="you@example.com" autocomplete="email"/>
        </div>
        <span class="form-error" id="signupEmailErr"></span>
      </div>
      <div class="form-group">
        <div class="form-field-wrap">
          <label class="form-field-label" for="signupPw">Password</label>
          <input class="form-input" type="password" id="signupPw" placeholder="Min 8 characters" autocomplete="new-password"/>
        </div>
        <div class="password-strength"><div class="strength-bar"><div class="strength-fill" id="strengthFill"></div></div><span class="strength-label" id="strengthLabel"></span></div>
        <span class="form-error" id="signupPwErr"></span>
      </div>
      <div class="form-group">
        <div class="form-field-wrap">
          <label class="form-field-label" for="signupRole">I want to</label>
          <select class="form-input" id="signupRole">
            <option value="buyer">Buy pre-loved fashion</option>
            <option value="seller">Buy & Sell</option>
          </select>
        </div>
      </div>
      <button type="submit" class="auth-submit">Create Account</button>
    </form>
    <div class="auth-form-footer">Already have an account? <a href="/login">Sign In</a></div>
  `;
}

function initLoginForm(block) {
  const form = block.querySelector('#loginForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = block.querySelector('#loginEmail').value.trim().toLowerCase();
    const pw = block.querySelector('#loginPw').value;
    const errEl = block.querySelector('#loginError');
    errEl.style.display = 'none';

    const users = JSON.parse(localStorage.getItem('rewear_users') || '[]');
    const user = users.find(u => u.email === email && u.passwordHash === hashPassword(pw));
    if (!user) { errEl.textContent = 'Invalid email or password.'; errEl.style.display = 'block'; return; }
    localStorage.setItem('rewear_user', JSON.stringify(user));
    const redirect = new URLSearchParams(window.location.search).get('redirect') || '/';
    window.location.href = redirect;
  });
}

function initSignupForm(block) {
  const form = block.querySelector('#signupForm');
  if (!form) return;

  block.querySelector('#signupPw')?.addEventListener('input', (e) => {
    const fill = block.querySelector('#strengthFill');
    const label = block.querySelector('#strengthLabel');
    const val = e.target.value;
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const levels = ['', 'weak', 'fair', 'good', 'strong'];
    const names = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    if (fill) { fill.className = `strength-fill ${levels[score] || ''}`; }
    if (label) label.textContent = val ? names[score] || '' : '';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const first = block.querySelector('#signupFirst').value.trim();
    const last = block.querySelector('#signupLast').value.trim();
    const email = block.querySelector('#signupEmail').value.trim().toLowerCase();
    const pw = block.querySelector('#signupPw').value;
    const role = block.querySelector('#signupRole').value;
    const errEl = block.querySelector('#signupError');
    errEl.style.display = 'none';

    if (!first || !last || !email || pw.length < 8) {
      errEl.textContent = 'Please fill all fields. Password must be at least 8 characters.';
      errEl.style.display = 'block';
      return;
    }

    const users = JSON.parse(localStorage.getItem('rewear_users') || '[]');
    if (users.find(u => u.email === email)) {
      errEl.textContent = 'An account with this email already exists.';
      errEl.style.display = 'block';
      return;
    }

    const user = { id: Date.now(), name: `${first} ${last}`, email, role, passwordHash: hashPassword(pw), joinedAt: new Date().toISOString() };
    users.push(user);
    localStorage.setItem('rewear_users', JSON.stringify(users));
    localStorage.setItem('rewear_user', JSON.stringify(user));
    window.location.href = '/';
  });
}

function hashPassword(pw) { return btoa(pw); }

function seedAdmin() {
  const users = JSON.parse(localStorage.getItem('rewear_users') || '[]');
  if (!users.find(u => u.email === 'admin@rewear.com')) {
    users.unshift({ id: 1, name: 'Admin', email: 'admin@rewear.com', role: 'admin', passwordHash: btoa('admin123'), joinedAt: new Date().toISOString() });
    localStorage.setItem('rewear_users', JSON.stringify(users));
  }
}
