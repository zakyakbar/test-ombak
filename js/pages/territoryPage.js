const TerritoryPage = {
  render() {
    const container = document.getElementById('page-territory');
    if (!container) return;
    const districts = [...new Set(AppState.stoRows.map((r) => r.district))];
    container.innerHTML = `
      <div class="section-card">
        <h2 class="section-title">Territory Overview</h2>
        <p class="section-desc">Ringkasan per Branch / District di wilayah ${APP_CONFIG.REGIONAL_NAME}.</p>
        <div class="kpi-grid">
          ${districts.map((d) => {
            const rows = AppState.stoRows.filter((r) => r.district === d);
            const psSum = rows.reduce((s, r) => s + r.ps.mtd, 0);
            return `<div class="kpi-box"><div class="kpi-label">BRANCH ${d} (${rows.length} STO)</div><div class="kpi-val">${psSum.toLocaleString('id-ID')} PS</div></div>`;
          }).join('')}
        </div>
      </div>
    `;
  }
};
