/**
 * State Management Sederhana & Reaktif
 * Menyimpan dataset aktif (default sample atau hasil import Excel Admin) dan filter UI.
 */
const AppState = {
  role: null, // 'viewer' | 'admin'
  periodText: APP_CONFIG.DEFAULT_PERIOD_TEXT,
  filters: {
    district: 'ALL',
    activityMode: 'ALL' // 'ALL' | 'ACTIVE_ONLY'
  },
  stoRows: [],
  listeners: [],

  subscribe(fn) {
    this.listeners.push(fn);
  },

  notify() {
    this.listeners.forEach((fn) => fn(this));
  },

  setRole(role) {
    this.role = role;
    if (role) {
      sessionStorage.setItem(APP_CONFIG.AUTH.STORAGE_KEY, role);
    } else {
      sessionStorage.removeItem(APP_CONFIG.AUTH.STORAGE_KEY);
    }
    this.notify();
  },

  setStoData(rows, periodText) {
    this.stoRows = rows;
    if (periodText) {
      this.periodText = periodText;
    }
    this.notify();
  },

  setFilter(key, value) {
    this.filters[key] = value;
    this.notify();
  }
};

/**
 * Dataset Default (Sesuai Screenshot STO Performance)
 * Akan otomatis terganti ketika Admin meng-import file sales_HH_Jabat_Adm_YYYYMMDD.xlsx
 */
const DEFAULT_STO_DATA = [
  // BRANCH SERANG
  { type: 'sto', district: 'SERANG', sto: 'SEG', namaCluster: 'SERANG · SERANG CILEGON', io: { m1: 111, mtd: 121, avg: 13.4, d7: 15, d1: 18, d: 12, mom: 9.0, wow: -20.0, dod: -33.3 }, re: { m1: 102, mtd: 110, avg: 12.2, d7: 14, d1: 15, d: 11, mom: 7.8, wow: -21.4, dod: -26.7 }, ps: { m1: 95, mtd: 102, avg: 11.3, d7: 12, d1: 14, d: 10, mom: 7.4, wow: -16.7, dod: -28.6 } },
  { type: 'sto', district: 'SERANG', sto: 'CKA', namaCluster: 'CIKUPA · KAB TANGERANG', io: { m1: 152, mtd: 126, avg: 14.0, d7: 14, d1: 25, d: 11, mom: -17.1, wow: -21.4, dod: -56.0 }, re: { m1: 138, mtd: 115, avg: 12.8, d7: 12, d1: 20, d: 10, mom: -16.7, wow: -16.7, dod: -50.0 }, ps: { m1: 120, mtd: 98, avg: 10.9, d7: 11, d1: 18, d: 9, mom: -18.3, wow: -18.2, dod: -50.0 } },
  { type: 'sto', district: 'SERANG', sto: 'RKS', namaCluster: 'RANGKASBITUNG · LEBAK PANDEGLANG', io: { m1: 96, mtd: 121, avg: 13.4, d7: 11, d1: 5, d: 10, mom: 26.0, wow: -9.1, dod: 100.0 }, re: { m1: 88, mtd: 108, avg: 12.0, d7: 10, d1: 6, d: 9, mom: 22.7, wow: -10.0, dod: 50.0 }, ps: { m1: 79, mtd: 95, avg: 10.6, d7: 9, d1: 5, d: 8, mom: 20.3, wow: -11.1, dod: 60.0 } },
  { type: 'sto', district: 'SERANG', sto: 'CRS', namaCluster: 'CIRUAS · SERANG CILEGON', io: { m1: 82, mtd: 82, avg: 9.1, d7: 6, d1: 9, d: 7, mom: 0.0, wow: 16.7, dod: -22.2 }, re: { m1: 74, mtd: 75, avg: 8.3, d7: 5, d1: 8, d: 6, mom: 1.4, wow: 20.0, dod: -25.0 }, ps: { m1: 68, mtd: 69, avg: 7.7, d7: 5, d1: 7, d: 6, mom: 1.5, wow: 20.0, dod: -14.3 } },
  { type: 'sto', district: 'SERANG', sto: 'PDG', namaCluster: 'PANDEGLANG · LEBAK PANDEGLANG', io: { m1: 38, mtd: 56, avg: 6.2, d7: 5, d1: 11, d: 4, mom: 47.4, wow: -20.0, dod: -63.6 }, re: { m1: 34, mtd: 50, avg: 5.6, d7: 4, d1: 9, d: 4, mom: 47.1, wow: 0.0, dod: -55.6 }, ps: { m1: 30, mtd: 45, avg: 5.0, d7: 4, d1: 8, d: 3, mom: 50.0, wow: -25.0, dod: -62.5 } },
  { type: 'sto', district: 'SERANG', sto: 'CLG', namaCluster: 'CILEGON · SERANG CILEGON', io: { m1: 62, mtd: 52, avg: 5.8, d7: 3, d1: 6, d: 6, mom: -16.1, wow: 100.0, dod: 0.0 }, re: { m1: 55, mtd: 48, avg: 5.3, d7: 3, d1: 5, d: 5, mom: -12.7, wow: 66.7, dod: 0.0 }, ps: { m1: 49, mtd: 42, avg: 4.7, d7: 3, d1: 5, d: 4, mom: -14.3, wow: 33.3, dod: -20.0 } },
  { type: 'sto', district: 'SERANG', sto: 'TGR', namaCluster: 'TIGA RAKSA · KAB TANGERANG', io: { m1: 50, mtd: 42, avg: 4.7, d7: 8, d1: 7, d: 4, mom: -16.0, wow: -50.0, dod: -42.9 }, re: { m1: 44, mtd: 38, avg: 4.2, d7: 7, d1: 6, d: 4, mom: -13.6, wow: -42.9, dod: -33.3 }, ps: { m1: 40, mtd: 34, avg: 3.8, d7: 6, d1: 5, d: 3, mom: -15.0, wow: -50.0, dod: -40.0 } },
  { type: 'sto', district: 'SERANG', sto: 'TJO', namaCluster: 'TENJO · KAB TANGERANG', io: { m1: 2, mtd: 0, avg: 0.0, d7: 0, d1: 0, d: 0, mom: -100.0, wow: null, dod: null }, re: { m1: 2, mtd: 0, avg: 0.0, d7: 0, d1: 0, d: 0, mom: -100.0, wow: null, dod: null }, ps: { m1: 1, mtd: 0, avg: 0.0, d7: 0, d1: 0, d: 0, mom: -100.0, wow: null, dod: null } },

  // BRANCH TANGERANG
  { type: 'sto', district: 'TANGERANG', sto: 'CPA', namaCluster: 'CIPUTAT · TANGSEL', io: { m1: 233, mtd: 269, avg: 29.9, d7: 36, d1: 34, d: 24, mom: 15.5, wow: -33.3, dod: -29.4 }, re: { m1: 210, mtd: 240, avg: 26.7, d7: 31, d1: 30, d: 22, mom: 14.3, wow: -29.0, dod: -26.7 }, ps: { m1: 185, mtd: 215, avg: 23.9, d7: 28, d1: 27, d: 20, mom: 16.2, wow: -28.6, dod: -25.9 } },
  { type: 'sto', district: 'TANGERANG', sto: 'TAN', namaCluster: 'TANGERANG · KOTA TANGERANG', io: { m1: 117, mtd: 169, avg: 18.8, d7: 24, d1: 18, d: 11, mom: 44.4, wow: -54.2, dod: -38.9 }, re: { m1: 105, mtd: 151, avg: 16.8, d7: 21, d1: 16, d: 10, mom: 43.8, wow: -52.4, dod: -37.5 }, ps: { m1: 92, mtd: 134, avg: 14.9, d7: 19, d1: 14, d: 9, mom: 45.7, wow: -52.6, dod: -35.7 } },
  { type: 'sto', district: 'TANGERANG', sto: 'SRP', namaCluster: 'SERPONG · TANGSEL', io: { m1: 83, mtd: 91, avg: 10.1, d7: 7, d1: 11, d: 15, mom: 9.6, wow: 114.3, dod: 36.4 }, re: { m1: 75, mtd: 82, avg: 9.1, d7: 6, d1: 10, d: 13, mom: 9.3, wow: 116.7, dod: 30.0 }, ps: { m1: 68, mtd: 74, avg: 8.2, d7: 5, d1: 9, d: 12, mom: 8.8, wow: 140.0, dod: 33.3 } },

  // BRANCH NORTHERN JAKARTA
  { type: 'sto', district: 'NORTHERN JAKARTA', sto: 'CKG', namaCluster: 'CENGKARENG · JAKBAR', io: { m1: 240, mtd: 240, avg: 26.7, d7: 18, d1: 30, d: 26, mom: 0.0, wow: 44.4, dod: -13.3 }, re: { m1: 216, mtd: 193, avg: 21.4, d7: 21, d1: 25, d: 26, mom: -10.6, wow: 23.8, dod: 4.0 }, ps: { m1: 182, mtd: 153, avg: 17.0, d7: 17, d1: 17, d: 18, mom: -15.9, wow: 5.9, dod: 5.9 } },
  { type: 'sto', district: 'NORTHERN JAKARTA', sto: 'TPR', namaCluster: 'TANJUNG PRIOK · JAKUT', io: { m1: 176, mtd: 181, avg: 20.1, d7: 22, d1: 24, d: 15, mom: 2.8, wow: -31.8, dod: -37.5 }, re: { m1: 167, mtd: 161, avg: 17.9, d7: 18, d1: 22, d: 17, mom: -3.6, wow: -5.6, dod: -22.7 }, ps: { m1: 140, mtd: 145, avg: 16.1, d7: 17, d1: 17, d: 17, mom: 3.6, wow: 0.0, dod: 0.0 } },
  { type: 'sto', district: 'NORTHERN JAKARTA', sto: 'TAR', namaCluster: 'TARUMAJAYA · JAKUT', io: { m1: 2, mtd: 0, avg: 0.0, d7: 0, d1: 0, d: 0, mom: -100.0, wow: null, dod: null }, re: { m1: 1, mtd: 0, avg: 0.0, d7: 0, d1: 0, d: 0, mom: -100.0, wow: null, dod: null }, ps: { m1: 1, mtd: 0, avg: 0.0, d7: 0, d1: 0, d: 0, mom: -100.0, wow: null, dod: null } },

  // BRANCH SOUTHERN JAKARTA
  { type: 'sto', district: 'SOUTHERN JAKARTA', sto: 'GBC', namaCluster: 'CIKINI · JAKPUSEL', io: { m1: 53, mtd: 59, avg: 6.6, d7: 8, d1: 10, d: 4, mom: 11.3, wow: -50.0, dod: -60.0 }, re: { m1: 48, mtd: 52, avg: 5.8, d7: 7, d1: 9, d: 4, mom: 8.3, wow: -42.9, dod: -55.6 }, ps: { m1: 42, mtd: 46, avg: 5.1, d7: 6, d1: 8, d: 3, mom: 9.5, wow: -50.0, dod: -62.5 } },
  { type: 'sto', district: 'SOUTHERN JAKARTA', sto: 'PSM', namaCluster: 'PASAR MINGGU · JAKPUSEL', io: { m1: 78, mtd: 59, avg: 6.6, d7: 4, d1: 5, d: 10, mom: -24.4, wow: 150.0, dod: 100.0 }, re: { m1: 70, mtd: 53, avg: 5.9, d7: 4, d1: 5, d: 9, mom: -24.3, wow: 125.0, dod: 80.0 }, ps: { m1: 62, mtd: 47, avg: 5.2, d7: 3, d1: 4, d: 8, mom: -24.2, wow: 166.7, dod: 100.0 } },
  { type: 'sto', district: 'SOUTHERN JAKARTA', sto: 'UNT', namaCluster: 'UNT · JAKPUSEL', io: { m1: 1, mtd: 0, avg: 0.0, d7: 0, d1: 0, d: 0, mom: -100.0, wow: null, dod: null }, re: { m1: 1, mtd: 0, avg: 0.0, d7: 0, d1: 0, d: 0, mom: -100.0, wow: null, dod: null }, ps: { m1: 0, mtd: 0, avg: 0.0, d7: 0, d1: 0, d: 0, mom: null, wow: null, dod: null } }
];
