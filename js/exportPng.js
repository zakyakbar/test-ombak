/**
 * Modul Export Bagian Halaman ke Gambar PNG
 * Menggunakan html2canvas dan membuka container scroll sementara agar seluruh tabel terekam utuh.
 */
const PngExporter = {
  async downloadElementAsPng(elementId, filenamePrefix = 'STO_Performance') {
    const targetEl = document.getElementById(elementId);
    if (!targetEl) return;

    const scrollWrappers = targetEl.querySelectorAll('.table-scroll-wrapper');
    const actionButtons = targetEl.querySelectorAll('.no-export');

    try {
      showToast('Menyiapkan gambar PNG...');
      // Sembunyikan tombol download sementara & buka overflow tabel agar tidak terpotong
      actionButtons.forEach((el) => el.classList.add('hidden'));
      scrollWrappers.forEach((el) => el.classList.add('capture-mode'));

      const canvas = await html2canvas(targetEl, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false
      });

      const dateSlug = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const link = document.createElement('a');
      link.download = `${filenamePrefix}_${dateSlug}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      showToast('File PNG berhasil diunduh.');
    } catch (err) {
      console.error('Export PNG gagal:', err);
      showToast('Gagal membuat gambar PNG.');
    } finally {
      scrollWrappers.forEach((el) => el.classList.remove('capture-mode'));
      actionButtons.forEach((el) => el.classList.remove('hidden'));
    }
  }
};
