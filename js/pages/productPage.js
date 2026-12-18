const ProductPage = {
  render() {
    const container = document.getElementById('page-product');
    if (!container) return;
    container.innerHTML = `
      <div class="section-card">
        <h2 class="section-title">Product Performance</h2>
        <p class="section-desc">Breakdown performa paket &amp; produk (tanpa produk HWA) s.d. ${AppState.periodText}.</p>
        <p style="margin-top:12px;color:#6b7280;">Gunakan tombol <strong>Import Excel</strong> (khusus Admin) di pojok kiri atas untuk memperbarui dataset dari file <code>sales_HH_Jabat_Adm_YYYYMMDD.xlsx</code>.</p>
      </div>
    `;
  }
};
