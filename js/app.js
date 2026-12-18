/**
 * Entry Point & Router Navigasi Halaman
 */
function showToast(message) {
  const toast = document.getElementById('toast-banner');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3500);
}

const Router = {
  currentPage: 'sto',

  init() {
    document.querySelectorAll('#main-nav .nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.navigate(tab.dataset.page);
      });
    });
  },

  navigate(pageName) {
    this.currentPage = pageName;
    document.querySelectorAll('#main-nav .nav-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.page === pageName);
    });

    document.querySelectorAll('.page-view').forEach((view) => {
      view.classList.add('hidden');
    });

    const activeView = document.getElementById(`page-${pageName}`);
    if (activeView) activeView.classList.remove('hidden');
    this.renderCurrent();
  },

  renderCurrent() {
    if (this.currentPage === 'summary') SummaryPage.render();
    if (this.currentPage === 'product') ProductPage.render();
    if (this.currentPage === 'territory') TerritoryPage.render();
    if (this.currentPage === 'sto') StoPage.render();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // Muat data awal
  AppState.setStoData(DEFAULT_STO_DATA, APP_CONFIG.DEFAULT_PERIOD_TEXT);

  // Inisialisasi modul
  AuthModule.init();
  ExcelImporter.init();
  Router.init();

  // Re-render otomatis setiap kali state atau filter berubah
  AppState.subscribe(() => {
    Router.renderCurrent();
  });

  // Default buka halaman STO (bagian D)
  Router.navigate('sto');
});
