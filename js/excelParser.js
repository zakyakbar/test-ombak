/**
 * Modul Import & Parsing File Excel (sales_HH_Jabat_Adm_YYYYMMDD.xlsx)
 * Berjalan 100% di sisi browser menggunakan SheetJS (XLSX).
 */
const ExcelImporter = {
  init() {
    const btnImport = document.getElementById('btn-import-excel');
    const fileInput = document.getElementById('excel-file-input');

    if (!btnImport || !fileInput) return;

    btnImport.addEventListener('click', () => {
      if (AppState.role !== 'admin') return;
      fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      this.parseWorkbook(file);
      fileInput.value = '';
    });
  },

  parseWorkbook(file) {
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        // Ekstrak tanggal dari nama file (sales_HH_Jabat_Adm_YYYYMMDD.xlsx) jika ada
        const dateMatch = file.name.match(/(\d{4})(\d{2})(\d{2})/);
        let detectedPeriod = AppState.periodText;
        if (dateMatch) {
          const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
          const day = parseInt(dateMatch[3], 10);
          const monthName = months[parseInt(dateMatch[2], 10) - 1] || dateMatch[2];
          detectedPeriod = `${day} ${monthName} ${dateMatch[1]}`;
        }

        const sheetName = workbook.SheetNames.find(
          (s) => s.toLowerCase().includes('sto')
        ) || workbook.SheetNames[0];

        const sheet = workbook.Sheets[sheetName];
        const rawMatrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null });
        const parsedRows = this.mapStoSheetRows(rawMatrix);

        if (parsedRows.length > 0) {
          AppState.setStoData(parsedRows, detectedPeriod);
          document.getElementById('data-period-label').textContent = `Data s.d. ${detectedPeriod}`;
          showToast(`Berhasil mengimpor ${parsedRows.length} baris STO dari ${file.name}`);
        } else {
          showToast('File terbaca, namun struktur baris STO tidak ditemukan. Pastikan sheet STO Performance sesuai.');
        }
      } catch (err) {
        console.error(err);
        showToast('Gagal memproses file Excel. Periksa format file .xlsx');
      }
    };
    reader.readAsArrayBuffer(file);
  },

  /**
   * Memetakan baris-baris dari sheet STO Performance ke struktur objek standar
   */
  mapStoSheetRows(matrix) {
    const result = [];
    let currentDistrict = 'UMUM';

    const toNum = (v) => {
      if (v === null || v === undefined || v === '' || v === '—' || v === '-') return 0;
      const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, '.').replace('%', ''));
      return isNaN(n) ? 0 : n;
    };

    const toPct = (v) => {
      if (v === null || v === undefined || v === '' || v === '—' || v === '-') return null;
      const n = typeof v === 'number' ? (Math.abs(v) <= 5 ? v * 100 : v) : parseFloat(String(v).replace(/,/g, '.').replace('%', ''));
      return isNaN(n) ? null : Number(n.toFixed(1));
    };

    for (let i = 0; i < matrix.length; i++) {
      const row = matrix[i];
      if (!row || !row[0]) continue;
      const col0 = String(row[0]).trim();

      // Deteksi baris subtotal BRANCH untuk mengelompokkan District berikutnya/sebelumnya
      if (col0.toUpperCase().startsWith('BRANCH ')) {
        const branchName = col0.replace(/^BRANCH\s+/i, '').trim().toUpperCase();
        // Tandai baris-baris STO sebelumnya yang belum memiliki district ke branch ini
        for (let j = result.length - 1; j >= 0; j--) {
          if (result[j].district === 'PENDING_BRANCH') {
            result[j].district = branchName;
          } else {
            break;
          }
        }
        currentDistrict = branchName;
        continue;
      }

      if (col0.toUpperCase() === APP_CONFIG.REGIONAL_NAME) continue;

      // Kode STO biasanya 3 huruf kapital (mis. SEG, CKA, CPA, CKG)
      if (/^[A-Z0-9]{3,4}$/.test(col0) && row[1]) {
        result.push({
          type: 'sto',
          district: 'PENDING_BRANCH',
          sto: col0,
          namaCluster: String(row[1]).trim(),
          io: {
            m1: toNum(row[2]), mtd: toNum(row[3]), avg: toNum(row[4]),
            d7: toNum(row[5]), d1: toNum(row[6]), d: toNum(row[7]),
            mom: toPct(row[8]), wow: toPct(row[9]), dod: toPct(row[10])
          },
          re: {
            m1: toNum(row[11]), mtd: toNum(row[12]), avg: toNum(row[13]),
            d7: toNum(row[14]), d1: toNum(row[15]), d: toNum(row[16]),
            mom: toPct(row[17]), wow: toPct(row[18]), dod: toPct(row[19])
          },
          ps: {
            m1: toNum(row[20]), mtd: toNum(row[21]), avg: toNum(row[22]),
            d7: toNum(row[23]), d1: toNum(row[24]), d: toNum(row[25]),
            mom: toPct(row[26]), wow: toPct(row[27]), dod: toPct(row[28])
          }
        });
      }
    }

    // Fallback jika ada baris yang belum tertutup baris BRANCH
    result.forEach((item) => {
      if (item.district === 'PENDING_BRANCH') item.district = currentDistrict;
    });

    return result;
  }
};
