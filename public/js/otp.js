// E-mail verification dialog shared by /login and /register (same markup on both pages).
//   Otp.open(email, demoOtp, onVerified)  - show the dialog for an account awaiting verification.
// In development without SMTP settings the API also returns the code (demoOtp) and the dialog shows it.
(function () {
  let email = null;
  let onVerified = null;

  const $ = (id) => document.getElementById(id);

  function showDemoCode(code) {
    const note = $('otp-demo-note');
    if (!note) return;
    note.hidden = !code;
    if (code) $('otp-demo-code').textContent = code;
  }

  function banner(message) {
    const el = $('otp-modal-error');
    if (!el) return;
    el.style.display = message ? 'block' : 'none';
    el.textContent = message || '';
  }

  function close() {
    const overlay = $('otpModalOverlay');
    if (!overlay) return;
    overlay.hidden = true;
    overlay.classList.remove('active');
  }

  function open(addr, demoOtp, callback) {
    email = addr;
    onVerified = callback;
    $('otp-email-display').textContent = addr;
    $('otp-input').value = '';
    $('otp_error').textContent = '';
    banner('');
    showDemoCode(demoOtp);
    const overlay = $('otpModalOverlay');
    overlay.hidden = false;
    overlay.classList.add('active');
    $('otp-input').focus();
  }

  async function post(url, payload) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
    return data;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const input = $('otp-input');
    if (!input) return;

    input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, '').slice(0, 6); });
    $('otpModalClose').addEventListener('click', close);
    $('otpModalOverlay').addEventListener('click', (e) => { if (e.target.id === 'otpModalOverlay') close(); });

    $('otp-resend-btn').addEventListener('click', async () => {
      const btn = $('otp-resend-btn');
      if (!email) return;
      btn.disabled = true;
      btn.textContent = 'Sending...';
      try {
        const data = await post('/api/auth/resend-otp', { email });
        showDemoCode(data.demoOtp);
        banner('');
      } catch (err) {
        banner(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Resend code';
      }
    });

    $('otp-submit-btn').addEventListener('click', async () => {
      const btn = $('otp-submit-btn');
      const code = input.value.trim();
      $('otp_error').textContent = '';
      if (code.length !== 6) { $('otp_error').textContent = 'Enter the 6-digit code.'; return; }

      btn.disabled = true;
      btn.textContent = 'Verifying...';
      banner('');
      try {
        const data = await post('/api/auth/verify-otp', { email, otp: code });
        if (onVerified) onVerified(data.data.user);
      } catch (err) {
        banner(err.message);
        btn.disabled = false;
        btn.textContent = 'Verify & continue';
      }
    });
  });

  window.Otp = { open, close };
})();
