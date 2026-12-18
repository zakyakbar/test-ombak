const SummaryPage = {
  render() {
    const container = document.getElementById('page-summary');
    if (!container) return;
    const totals = AppState.stoRows.reduce(
      (acc, r) => {
        acc.io += r.io.mtd;
        acc.re += r.re.mtd;
        acc.ps += r.ps.mtd;
        return acc;
      },
      { io: 0, re: 0, ps: 0 }
    );

    container.innerHTML = `
      <div class="section-card">
        <h2 class="section-title">Summary Performance (${APP_CONFIG.REGIONAL_NAME})</h2>
        <p class="section-desc">Ringkasan agregat MTD s.d. ${AppState.periodText} berdasarkan data STO aktif.</p>
        <div class="kpi-grid">
          <div class="kpi-box"><div class="kpi-label">Total IO MTD</div><div class="kpi-val">${totals.io.toLocaleString('id-ID')}</div></div>
          <div class="kpi-box"><div class="kpi-label">Total RE MTD</div><div class="kpi-val">${totals.re.toLocaleString('id-ID')}</div></div>
          <div class="kpi-box"><div class="kpi-label">Total PS MTD</div><div class="kpi-val">${totals.ps.toLocaleString('id-ID')}</div></div>
          <div class="kpi-box"><div class="kpi-label">Rasio PS / IO MTD</div><div class="kpi-val">${totals.io > 0 ? ((totals.ps / totals.io) * 100).toFixed(1) : '0.0'}%</div></div>
        </div>
      </div>
    `;
  }
};
