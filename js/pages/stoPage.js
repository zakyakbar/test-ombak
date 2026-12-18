/**
 * Halaman D: STO Performance
 * Fitur:
 * 1. Tombol Download PNG di pojok kanan atas
 * 2. Freeze Header (2 baris header merah) saat scroll ke bawah + Sticky kolom STO & Nama STO - Cluster
 * 3. 4 Kelompok Kolom: IO, RE, PS, dan Rasio MTD (RE/IO & PS/RE)
 * 4. Menampilkan seluruh STO secara default kecuali user mem-filter District atau memilih mode transaksi
 */
const StoPage = {
  render() {
    const container = document.getElementById('page-sto');
    if (!container) return;

    const allRows = AppState.stoRows;
    const districts = [...new Set(allRows.map((r) => r.district))];

    // Filter berdasarkan District & Mode Tampilan
    const filteredRows = allRows.filter((row) => {
      const matchDistrict = AppState.filters.district === 'ALL' || row.district === AppState.filters.district;
      const hasTx = (row.io.mtd + row.re.mtd + row.ps.mtd) > 0;
      const matchActivity = AppState.filters.activityMode === 'ALL' || hasTx;
      return matchDistrict && matchActivity;
    });

    // Kelompokkan per District untuk membuat baris subtotal BRANCH dan Grand Total JAKARTA BANTEN
    const groupedByDistrict = this.groupAndAggregate(filteredRows);

    container.innerHTML = `
      <div class="section-card" id="sto-capture-area">
        <div class="section-header-top">
          <div>
            <h2 class="section-title">STO Performance</h2>
            <p class="section-desc">
              Mengikuti sheet STO Performance: dihitung dari detail raw_io_terr, raw_re_terr, raw_ps_terr per kode STO s.d. <strong>${AppState.periodText}</strong>. Detail kecamatan/STO bisa jadi belum lengkap, khususnya H-1 s.d. H-2, sehingga totalnya bisa berbeda dari angka WOK (raw_io/raw_re/raw_ps).
            </p>
          </div>
          <!-- TOMBOL DOWNLOAD PNG DI POJOK KANAN ATAS -->
          <button type="button" id="btn-download-sto-png" class="btn btn-outline no-export" title="Download tabel STO Performance sebagai gambar PNG">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            <span>Download PNG</span>
          </button>
        </div>

        <!-- FILTER BAR -->
        <div class="filter-bar no-export">
          <div class="filter-group">
            <label for="filter-district" class="filter-label">District</label>
            <select id="filter-district" class="filter-select">
              <option value="ALL" ${AppState.filters.district === 'ALL' ? 'selected' : ''}>Semua District</option>
              ${districts.map((d) => `<option value="${d}" ${AppState.filters.district === d ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <span class="filter-label">Tampilkan</span>
            <div class="segmented-control">
              <button type="button" class="seg-btn ${AppState.filters.activityMode === 'ALL' ? 'active' : ''}" data-mode="ALL">Semua STO</button>
              <button type="button" class="seg-btn ${AppState.filters.activityMode === 'ACTIVE_ONLY' ? 'active' : ''}" data-mode="ACTIVE_ONLY">Hanya yang ada transaksi</button>
            </div>
          </div>
        </div>

        <!-- TABEL STO DENGAN FREEZE HEADER -->
        <div class="table-scroll-wrapper">
          <table class="sto-table">
            <thead>
              <tr class="header-group-row">
                <th rowspan="2" class="col-sto">STO</th>
                <th rowspan="2" class="col-nama">Nama STO · Cluster</th>
                <th colspan="9">IO</th>
                <th colspan="9">RE</th>
                <th colspan="9">PS</th>
                <th colspan="2">Rasio MTD</th>
              </tr>
              <tr class="header-sub-row">
                <!-- IO -->
                <th>M-1</th><th>MTD</th><th>Avg/hari</th><th>D-7</th><th>D-1</th><th>D</th><th>MoM</th><th>WoW</th><th>DoD</th>
                <!-- RE -->
                <th>M-1</th><th>MTD</th><th>Avg/hari</th><th>D-7</th><th>D-1</th><th>D</th><th>MoM</th><th>WoW</th><th>DoD</th>
                <!-- PS -->
                <th>M-1</th><th>MTD</th><th>Avg/hari</th><th>D-7</th><th>D-1</th><th>D</th><th>MoM</th><th>WoW</th><th>DoD</th>
                <!-- Rasio MTD -->
                <th>RE/IO</th><th>PS/RE</th>
              </tr>
            </thead>
            <tbody>
              ${this.renderTableBody(groupedByDistrict)}
            </tbody>
          </table>
        </div>

        <div class="table-footnotes">
          <div>Avg/hari = MTD &divide; jumlah hari berjalan. WoW = D vs D-7, DoD = D vs D-1. Subtotal per branch; STO diurutkan dari PS MTD terbesar.</div>
          <div>Sumber: Sales_HH_JABAT_Adm. Total dari raw_io, raw_re &amp; raw_ps; detail kecamatan dari raw_*_terr (H-1). Tanpa produk HWA.</div>
        </div>
      </div>
    `;

    this.bindEvents();
  },

  bindEvents() {
    const btnPng = document.getElementById('btn-download-sto-png');
    if (btnPng) {
      btnPng.addEventListener('click', () => {
        PngExporter.downloadElementAsPng('sto-capture-area', 'STO_Performance');
      });
    }

    const districtSelect = document.getElementById('filter-district');
    if (districtSelect) {
      districtSelect.addEventListener('change', (e) => {
        AppState.setFilter('district', e.target.value);
      });
    }

    document.querySelectorAll('#page-sto .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        AppState.setFilter('activityMode', btn.dataset.mode);
      });
    });
  },

  groupAndAggregate(rows) {
    const map = new Map();
    rows.forEach((r) => {
      if (!map.has(r.district)) map.set(r.district, []);
      map.get(r.district).push(r);
    });

    const groups = [];
    const grandTotal = this.createEmptyAccumulator();

    map.forEach((items, district) => {
      // Urutkan STO berdasarkan PS MTD terbesar sesuai catatan footer
      const sorted = [...items].sort((a, b) => b.ps.mtd - a.ps.mtd);
      const branchAcc = this.createEmptyAccumulator();

      sorted.forEach((item) => {
        this.addToAccumulator(branchAcc, item);
        this.addToAccumulator(grandTotal, item);
      });

      groups.push({
        district,
        items: sorted,
        subtotal: this.finalizeAccumulator(branchAcc)
      });
    });

    return {
      groups,
      grandTotal: this.finalizeAccumulator(grandTotal)
    };
  },

  createEmptyAccumulator() {
    const blank = () => ({ m1: 0, mtd: 0, avg: 0, d7: 0, d1: 0, d: 0 });
    return { io: blank(), re: blank(), ps: blank() };
  },

  addToAccumulator(acc, row) {
    ['io', 're', 'ps'].forEach((k) => {
      acc[k].m1 += row[k].m1;
      acc[k].mtd += row[k].mtd;
      acc[k].avg += row[k].avg;
      acc[k].d7 += row[k].d7;
      acc[k].d1 += row[k].d1;
      acc[k].d += row[k].d;
    });
  },

  finalizeAccumulator(acc) {
    const calcPct = (curr, prev) => (prev > 0 ? ((curr - prev) / prev) * 100 : null);
    ['io', 're', 'ps'].forEach((k) => {
      acc[k].mom = calcPct(acc[k].mtd, acc[k].m1);
      acc[k].wow = calcPct(acc[k].d, acc[k].d7);
      acc[k].dod = calcPct(acc[k].d, acc[k].d1);
    });
    return acc;
  },

  renderTableBody({ groups, grandTotal }) {
    if (groups.length === 0) {
      return `<tr><td colspan="31" style="text-align:center;padding:24px;color:#6b7280;">Tidak ada data STO untuk filter yang dipilih.</td></tr>`;
    }

    let html = '';
    groups.forEach((grp) => {
      grp.items.forEach((row) => {
        html += this.renderRow(row.sto, row.namaCluster, row, '');
      });
      html += this.renderRow(`BRANCH ${grp.district}`, '', grp.subtotal, 'row-branch');
    });

    if (AppState.filters.district === 'ALL') {
      html += this.renderRow(APP_CONFIG.REGIONAL_NAME, '', grandTotal, 'row-total');
    }

    return html;
  },

  renderRow(col1, col2, metrics, rowClass) {
    const reIo = metrics.io.mtd > 0 ? (metrics.re.mtd / metrics.io.mtd) * 100 : null;
    const psRe = metrics.re.mtd > 0 ? (metrics.ps.mtd / metrics.re.mtd) * 100 : null;

    return `
      <tr class="${rowClass}">
        <td class="col-sto">${col1}</td>
        <td class="col-nama">${col2}</td>
        ${this.renderMetricCells(metrics.io)}
        ${this.renderMetricCells(metrics.re)}
        ${this.renderMetricCells(metrics.ps)}
        <td class="num-cell">${this.formatRatio(reIo)}</td>
        <td class="num-cell">${this.formatRatio(psRe)}</td>
      </tr>
    `;
  },

  renderMetricCells(m) {
    return `
      <td class="num-cell">${this.formatInt(m.m1)}</td>
      <td class="num-cell">${this.formatInt(m.mtd)}</td>
      <td class="num-cell">${this.formatDec(m.avg)}</td>
      <td class="num-cell">${this.formatInt(m.d7)}</td>
      <td class="num-cell">${this.formatInt(m.d1)}</td>
      <td class="num-cell">${this.formatInt(m.d)}</td>
      <td class="num-cell ${this.getDeltaClass(m.mom)}">${this.formatDelta(m.mom)}</td>
      <td class="num-cell ${this.getDeltaClass(m.wow)}">${this.formatDelta(m.wow)}</td>
      <td class="num-cell ${this.getDeltaClass(m.dod)}">${this.formatDelta(m.dod)}</td>
    `;
  },

  formatInt(n) {
    return Math.round(n).toLocaleString('id-ID');
  },

  formatDec(n) {
    return Number(n).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  },

  formatDelta(val) {
    if (val === null || val === undefined || isNaN(val)) return '—';
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  },

  formatRatio(val) {
    if (val === null || val === undefined || isNaN(val)) return '—';
    return `${val.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  },

  getDeltaClass(val) {
    if (val === null || val === undefined || isNaN(val) || val === 0) return 'val-neutral';
    return val > 0 ? 'val-pos' : 'val-neg';
  }
};
