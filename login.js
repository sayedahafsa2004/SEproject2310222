/* ============================================================
   MindCare – js/login.js
   Handles login and register form logic.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  Auth.requireGuest();

  /* ── Login Form ─────────────────────────────────────────── */
  const loginForm  = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const loginBtn   = document.getElementById('login-btn');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email    = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      if (!email || !password) return;

      const origText = loginBtn.textContent;
      Utils.setButtonLoading(loginBtn, true, origText);
      loginError.classList.remove('visible');

      try {
        await Auth.login(email, password);
        Utils.toast('Welcome back! 👋', 'success');
        setTimeout(() => { window.location.href = '/index.html'; }, 600);
      } catch (err) {
        loginError.textContent = err.message || 'Invalid email or password.';
        loginError.classList.add('visible');
        Utils.setButtonLoading(loginBtn, false, origText);
      }
    });
  }

  /* ── Register Form ──────────────────────────────────────── */
  const registerForm  = document.getElementById('register-form');
  const registerError = document.getElementById('register-error');
  const registerBtn   = document.getElementById('register-btn');

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const full_name = document.getElementById('full_name').value.trim();
      const email     = document.getElementById('email').value.trim();
      const password  = document.getElementById('password').value;
      const confirm   = document.getElementById('confirm_password')?.value;

      if (confirm && password !== confirm) {
        registerError.textContent = 'Passwords do not match.';
        registerError.classList.add('visible');
        return;
      }

      const origText = registerBtn.textContent;
      Utils.setButtonLoading(registerBtn, true, origText);
      registerError.classList.remove('visible');

      try {
        await Auth.register({ full_name, email, password, role: 'patient' });
        Utils.toast('Account created! Please log in.', 'success');
        setTimeout(() => { window.location.href = '/pages/login.html'; }, 800);
      } catch (err) {
        registerError.textContent = err.message || 'Registration failed.';
        registerError.classList.add('visible');
        Utils.setButtonLoading(registerBtn, false, origText);
      }
    });
  }

  /* ── Password toggle ────────────────────────────────────── */
  document.querySelectorAll('.pw-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      const isText = target.type === 'text';
      target.type = isText ? 'password' : 'text';
      btn.innerHTML = isText ? eyeIcon : eyeOffIcon;
    });
  });
});

const eyeIcon    = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const eyeOffIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;