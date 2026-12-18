const getDashboard = (role) => {
  return role === 'Admin' ? '/admin' : '/dashboard';
};

// Admins always land on their dashboard; everyone else returns to the page that sent them to log in.
const resolvePostLoginDest = (role) => {
  if (role === 'Admin') return getDashboard(role);
  return App.redirectParam() || getDashboard(role);
};

document.addEventListener('DOMContentLoaded', () => {
  initAtmosphericReveal();
  initGlowInputs();

  const pending = App.redirectParam();
  const registerLink = document.getElementById('register-link');
  if (pending && registerLink) registerLink.href = '/register?redirect=' + encodeURIComponent(pending);

  const form = document.getElementById('login-form');
  const errDiv = document.getElementById('login-error');
  const toggleBtn = document.getElementById('togglePasswordBtn');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const pwd = document.getElementById('password');
      const icon = toggleBtn.querySelector('i');
      if (pwd.type === 'password') { pwd.type = 'text'; icon.className = 'far fa-eye-slash'; }
      else { pwd.type = 'password'; icon.className = 'far fa-eye'; }
    });
  }

  if (errDiv && new URLSearchParams(location.search).has('ended')) {
    errDiv.textContent = 'You were logged out because you were away for a while. Please log in again.';
    errDiv.style.display = 'block';
  }

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errDiv) errDiv.style.display = 'none';

    const email      = document.getElementById('username').value.trim();
    const password   = document.getElementById('password').value;
    const submitBtn  = form.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.textContent = 'Signing in...'; submitBtn.disabled = true; }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });
      const data = await res.json();

      if (!res.ok && data.needsVerification) {
        Otp.open(data.data.email, data.demoOtp, (user) => { window.location.href = resolvePostLoginDest(user.role); });
        if (submitBtn) { submitBtn.textContent = 'Sign In'; submitBtn.disabled = false; }
        return;
      }
      if (!res.ok) throw new Error(data.message || 'Invalid email or password');

      const { data: { user } } = data;
      window.location.href = resolvePostLoginDest(user.role);
    } catch (err) {
      if (errDiv) { errDiv.style.display = 'block'; errDiv.textContent = err.message; }
      if (submitBtn) { submitBtn.textContent = 'Sign In'; submitBtn.disabled = false; }
    }
  });
});

function initAtmosphericReveal() {
  document.querySelectorAll('.reveal-item').forEach((el, i) => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(20px)';
    el.style.transition = `all 0.8s cubic-bezier(0.16,1,0.3,1) ${0.2 + i * 0.1}s`;
    requestAnimationFrame(() => {
      el.style.opacity   = '1';
      el.style.transform = 'translateY(0)';
    });
  });
}

function initGlowInputs() {
  document.querySelectorAll('input, select, textarea').forEach(input => {
    input.addEventListener('focus', () => input.parentElement.classList.add('glow-active'));
    input.addEventListener('blur',  () => input.parentElement.classList.remove('glow-active'));
  });
}
