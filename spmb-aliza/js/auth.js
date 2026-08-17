/* =========================================================
   auth.js
   ---------------------------------------------------------
   Sistem LOGIN, terpisah dari database.js dan dashboard.js.
   Bertugas untuk:
   - Memvalidasi username & sandi (via DB.validateLogin)
   - Menyimpan sesi pengguna yang sedang login
   - Menjaga (guard) halaman dashboard agar tidak bisa diakses
     tanpa login
   ========================================================= */

const AUTH = (() => {
  const SESSION_KEY = "spmb_aliza_session";

  function login(username, password) {
    const result = DB.validateLogin(username, password);
    if (!result.ok) return result;

    const session = {
      username: result.user.username,
      namaPetugas: result.user.namaPetugas,
      kodePetugas: result.user.kodePetugas,
      role: result.user.role,
      loginAt: new Date().toISOString(),
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true, session };
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function getSession() {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function isLoggedIn() {
    return !!getSession();
  }

  /** Panggil di paling atas halaman dashboard: redirect ke login jika belum masuk */
  function guardDashboard() {
    if (!isLoggedIn()) {
      window.location.href = "login.html";
    }
  }

  /** Panggil di halaman login: jika sudah login, langsung lempar ke dashboard */
  function redirectIfLoggedIn() {
    if (isLoggedIn()) {
      window.location.href = "dashboard.html";
    }
  }

  return { login, logout, getSession, isLoggedIn, guardDashboard, redirectIfLoggedIn };
})();
