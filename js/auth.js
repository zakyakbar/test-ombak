/**
 * Modul Autentikasi & Kontrol Hak Akses (Viewer vs Admin)
 */
const AuthModule = {
  init() {
    const savedRole = sessionStorage.getItem(APP_CONFIG.AUTH.STORAGE_KEY);
    if (savedRole === 'viewer' || savedRole === 'admin') {
      AppState.setRole(savedRole);
      this.applyRoleUI(savedRole);
    }

    const loginForm = document.getElementById('login-form');
    const logoutBtn = document.getElementById('btn-logout');

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pwd = document.getElementById('login-password').value.trim();
        this.attemptLogin(pwd);
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.logout());
    }
  },

  attemptLogin(password) {
    const errorEl = document.getElementById('login-error');
    if (password === APP_CONFIG.AUTH.ADMIN_PASSWORD) {
      errorEl.classList.add('hidden');
      AppState.setRole('admin');
      this.applyRoleUI('admin');
    } else if (password === APP_CONFIG.AUTH.VIEWER_PASSWORD) {
      errorEl.classList.add('hidden');
      AppState.setRole('viewer');
      this.applyRoleUI('viewer');
    } else {
      errorEl.classList.remove('hidden');
    }
  },

  applyRoleUI(role) {
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');
    const adminImportWrapper = document.getElementById('admin-import-wrapper');
    const roleBadge = document.getElementById('role-badge');

    loginScreen.classList.add('hidden');
    appShell.classList.remove('hidden');

    if (role === 'admin') {
      adminImportWrapper.classList.remove('hidden');
      roleBadge.textContent = 'Admin';
      roleBadge.classList.add('admin');
    } else {
      // Pastikan tombol import benar-benar disembunyikan untuk pengguna biasa
      adminImportWrapper.classList.add('hidden');
      roleBadge.textContent = 'Pengguna Biasa';
      roleBadge.classList.remove('admin');
    }
  },

  logout() {
    AppState.setRole(null);
    document.getElementById('login-password').value = '';
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
  }
};
