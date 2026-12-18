# Sales HH JABAT Dashboard

Dashboard monitoring performa penjualan regional Jakarta Banten (IO, RE, PS, dan Rasio MTD) yang dibangun dengan arsitektur modular Vanilla HTML/CSS/JavaScript tanpa ketergantungan backend berat sehingga mudah dimigrasi ke server mana pun (GitHub Pages, Cloudflare Pages, Nginx, Apache, maupun Vercel).

## Struktur Folder
- `index.html` — Kerangka utama aplikasi, layar login, header, dan kontainer halaman.
- `css/styles.css` — Seluruh gaya tampilan, warna tema, freeze header tabel (`position: sticky`), dan mode cetak PNG.
- `js/config.js` — Konfigurasi terpusat (password Viewer/Admin, nama sheet Excel, dan konstanta regional).
- `js/state.js` — Manajemen state data dan dataset default STO.
- `js/auth.js` — Logika login pengguna biasa (`Jabat123`) vs Admin (`Admin123`) serta kontrol visibilitas tombol Import Excel.
- `js/excelParser.js` — Pembacaan file `sales_HH_Jabat_Adm_YYYYMMDD.xlsx` di browser menggunakan SheetJS.
- `js/exportPng.js` — Fitur ekspor tabel utuh ke gambar PNG menggunakan `html2canvas`.
- `js/pages/` — Modul terpisah untuk setiap halaman (`summaryPage.js`, `productPage.js`, `territoryPage.js`, `stoPage.js`).
- `js/app.js` — Inisialisasi aplikasi dan navigasi antar-halaman.
