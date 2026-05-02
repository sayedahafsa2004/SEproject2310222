/* ============================================================
   MindCare – js/auth.js
   Manages login state, guards, and user session.
   ============================================================ */

const Auth = (() => {
  /* ── Helpers ──────────────────────────────────────────────── */
  const getToken = ()       => localStorage.getItem('mc_token');
  const setToken = (t)      => localStorage.setItem('mc_token', t);
  const clearToken = ()     => localStorage.removeItem('mc_token');
  const getUser = ()        => { try { return JSON.parse(localStorage.getItem('mc_user')); } catch { return null; } };
  const setUser = (u)       => localStorage.setItem('mc_user', JSON.stringify(u));
  const clearUser = ()      => localStorage.removeItem('mc_user');

  const isLoggedIn = ()     => !!getToken();

  /* ── Guard: redirect to login if no token ─────────────────── */
  const requireAuth = () => {
    if (!isLoggedIn()) {
      window.location.href = '/pages/login.html';
    }
  };

  /* ── Guard: redirect to dashboard if already logged in ──────── */
  const requireGuest = () => {
    if (isLoggedIn()) {
      window.location.href = '/index.html';
    }
  };

  /* ── Login ────────────────────────────────────────────────── */
  const login = async (email, password) => {
    const data = await window.API.Auth.login(email, password);
    setToken(data.access_token);
    const user = await window.API.Auth.me();
    setUser(user);
    return user;
  };

  /* ── Register ─────────────────────────────────────────────── */
  const register = async (payload) => {
    const user = await window.API.Auth.register(payload);
    return user;
  };

  /* ── Logout ───────────────────────────────────────────────── */
  const logout = () => {
    clearToken();
    clearUser();
    window.location.href = '/pages/login.html';
  };

  /* ── Refresh user from API ────────────────────────────────── */
  const refreshUser = async () => {
    try {
      const user = await window.API.Auth.me();
      setUser(user);
      return user;
    } catch {
      return getUser();
    }
  };

  /* ── Fill user info into UI elements ─────────────────────── */
  const populateUserUI = (user) => {
    if (!user) return;
    const initials = user.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() ?? 'U';
    const firstName = user.full_name?.split(' ')[0] ?? 'User';

    // Header welcome
    document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = firstName);
    document.querySelectorAll('[data-user-full]').forEach(el => el.textContent = user.full_name);
    document.querySelectorAll('[data-user-email]').forEach(el => el.textContent = user.email);
    document.querySelectorAll('[data-user-role]').forEach(el => el.textContent = user.role ?? 'Patient');
    document.querySelectorAll('[data-user-initials]').forEach(el => el.textContent = initials);
  };

  return { getToken, getUser, isLoggedIn, requireAuth, requireGuest, login, register, logout, refreshUser, populateUserUI };
})();

window.Auth = Auth;