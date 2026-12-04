PRD: Website E-commerce KARSA (Tugas Kuliah)
Versi: 2.0 (disederhanakan untuk tugas kuliah) · Tanggal: 24 November 2026 · Sumber desain: 8 mockup layar (Beranda, Katalog, Detail Produk, Keranjang, Checkout, BCA Virtual Account, QRIS, Pembayaran Berhasil)
1. Ringkasan Proyek
KARSA adalah website toko busana lokal bertema serat alami (linen, katun, kanvas) dengan tampilan minimalis dan hangat. Proyek ini membangun prototipe e-commerce yang berfungsi penuh dari sisi alur pengguna: menjelajah produk, memilih varian, memasukkan ke keranjang, checkout, lalu menyelesaikan pembayaran simulasi (BCA Virtual Account atau QRIS) hingga halaman konfirmasi.
Karena ini tugas kuliah, tidak ada transaksi uang nyata. Data produk memakai data statis, keranjang dan pesanan disimpan di browser, dan pembayaran disimulasikan. Fokus penilaian adalah kesesuaian dengan desain, kelengkapan alur, kerapian kode, dan kemampuan presentasi.
2. Tujuan
#	Tujuan	Indikator selesai
1	Mengimplementasikan 8 halaman sesuai mockup	Tampilan minimal 90% mirip desain di desktop
2	Alur belanja end-to-end berjalan	Dari Beranda sampai Konfirmasi tanpa error
3	Total harga konsisten di semua halaman	Subtotal, ongkir, dan total sama di keranjang, checkout, bayar, dan konfirmasi
4	Responsif	Tampil baik di desktop (1280 px), tablet, dan ponsel (375 px)
5	Dapat dipresentasikan	Ter-deploy ke link publik dan ada dokumentasi
3. Pengguna Sasaran (untuk Skenario Demo)
•	Pembeli (Artika Wibowo): akun demo yang sudah login, alamat tersimpan di Jakarta Selatan, ingin membeli kemeja dan celana linen dengan gratis ongkir.
•	Dosen/penguji: menilai kelengkapan fitur, alur, dan kode.
Tidak ada panel admin pada proyek ini.
4. Ruang Lingkup
Wajib (dikerjakan):
•	8 halaman sesuai mockup, ditambah komponen header dan footer yang dipakai bersama.
•	Katalog dengan filter, sortir, dan paginasi yang benar-benar bekerja.
•	Keranjang dengan ubah jumlah, hapus, voucher, dan ringkasan harga.
•	Checkout dengan pilihan kurir dan metode bayar.
•	Pembayaran simulasi (VA BCA dan QRIS) beserta konfirmasi.
Opsional (jika waktu cukup): wishlist, pencarian, dark mode tidak termasuk, halaman daftar pesanan, metode bayar Mandiri/BNI/BRI, kartu kredit, COD, hitung mundur batas bayar.
Di luar lingkup: login/registrasi nyata, database server, payment gateway nyata, pengiriman email atau WhatsApp nyata, integrasi API kurir, panel admin, halaman Koleksi dan Tentang Kami (menu ditampilkan sebagai tautan placeholder). Halaman Jurnal Studio dibuat sederhana dengan tulisan statis.
5. Tech Stack
Lapisan	Pilihan	Alasan
Framework	Next.js 14+ (App Router)	Routing berbasis folder, satu proyek untuk semua halaman
Bahasa	TypeScript	Tipe data produk, varian, dan pesanan mencegah bug
Styling	Tailwind CSS	Cepat meniru desain, mudah responsif
Font	Playfair Display (judul/harga) dan Inter (isi) via next/font	Mendekati tipografi serif dan sans pada mockup
Ikon	lucide-react	Ikon ringan yang mirip desain
State keranjang	Zustand (dengan middleware persist ke localStorage)	Sederhana, keranjang tetap ada setelah refresh
Data	File data/products.ts (atau JSON)	Tanpa database
Form	State React biasa, validasi manual (opsional zod)	Cukup untuk skala tugas
Hosting	Vercel (gratis)	Deploy dari GitHub, link siap presentasi
Versi kode	Git dan GitHub	Riwayat commit sebagai bukti pengerjaan
Alternatif jika tim belum menguasai React: HTML, CSS, dan JavaScript murni dengan Tailwind. Struktur halaman dan kebutuhan di bawah tetap berlaku.
6. Peta Halaman (Routing)
Halaman	Rute	Mockup
Beranda	/	Beranda
Katalog	/katalog	Katalog Produk
Detail Produk	/produk/[slug]	Detail Produk
Keranjang	/keranjang	Keranjang Belanja
Checkout	/checkout	Checkout dan Pembayaran
Pembayaran	/pembayaran/[orderId]	BCA VA atau QRIS (tergantung metode)
Konfirmasi	/pesanan/[orderId]/berhasil	Pesanan dan Pembayaran Berhasil
Daftar pesanan (opsional)	/pesanan	Tidak ada, dibuat sederhana
Placeholder	/koleksi, /tentang, /jurnal	Halaman "Segera hadir"
7. Alur Pengguna
1.	Beranda → klik kategori atau produk → Katalog atau Detail Produk.
2.	Katalog → filter dan sortir → klik produk → Detail Produk.
3.	Detail Produk → pilih warna, ukuran, jumlah → Tambah ke Keranjang (ke keranjang) atau Beli Sekarang (langsung ke checkout).
4.	Keranjang → ubah jumlah, terapkan voucher → Lanjut ke Checkout.
5.	Checkout → cek kontak dan alamat, pilih kurir dan metode bayar → Bayar Sekarang (pesanan dibuat, status "menunggu pembayaran").
6.	Pembayaran (VA BCA atau QRIS) → Cek Status Pembayaran.
7.	Konfirmasi → Lihat Pesanan atau Lanjut Belanja.
8. Persyaratan Fungsional
Prioritas: P0 wajib, P1 sebaiknya ada, P2 opsional.
8.1 Komponen Global
ID	Persyaratan	Prioritas
G-01	Header: logo KARSA (satu saja), menu Beranda, Katalog, Koleksi, Tentang Kami, Jurnal; menu aktif bergaris bawah	P0
G-02	Kolom pencarian yang mengarah ke /katalog?q=... dan memfilter nama produk	P1
G-03	Ikon wishlist dan keranjang dengan badge jumlah yang menghitung total kuantitas dan sinkron dengan store	P0
G-04	Avatar akun demo (tanpa fungsi login)	P2
G-05	Footer ringkas pada halaman checkout dan pembayaran; footer penuh pada beranda	P1
G-06	Layout responsif: menu hamburger di ponsel, filter katalog sebagai drawer	P0
G-07	Format rupiah seragam lewat satu fungsi formatRupiah()	P0
8.2 Beranda
ID	Persyaratan	Prioritas
H-01	Hero: label kurasi, judul, deskripsi, tiga statistik, tombol "Jelajahi Koleksi" (ke katalog) dan "Baca Jurnal Studio"	P0
H-02	Foto hero dengan kartu produk unggulan (nama dan harga) yang menuju detail produk	P1
H-03	Pita nilai merek (jahitan tailor, pewarnaan ramah lingkungan, dan seterusnya)	P2
H-04	Kategori Pilihan: tiga kartu (Atasan & Kemeja, Bawahan & Celana, Aksesoris & Tas) dengan jumlah artikel dari data nyata; klik membuka katalog terfilter	P0
H-05	Koleksi Terfavorit: empat kartu produk (label, bahan, rating, swatch, harga, wishlist) dan tombol "Lihat Seluruh Artikel"	P0
H-06	Seksi Filosofi Produksi: foto, kutipan, tiga kartu metrik	P1
H-07	Seksi Kunjungi Studio: kartu jam buka dan alamat, peta (gambar statis atau embed Google Maps), tombol reservasi dan petunjuk arah	P1
8.3 Katalog Produk
ID	Persyaratan	Prioritas
C-01	Breadcrumb, judul "Semua Koleksi Busana", lencana jumlah produk, deskripsi	P0
C-02	Grid 3 kolom (desktop), 2 (tablet), 1–2 (ponsel)	P0
C-03	Kartu produk: foto, label (mis. 15% OFF, Best Seller, Edisi Terbatas), tombol wishlist, rating dan jumlah ulasan, swatch warna, nama, harga, harga coret, status stok	P0
C-04	Sortir: Koleksi Terbaru, Harga Terendah, Harga Tertinggi, Rating Tertinggi	P0
C-05	Filter kategori (checkbox dengan jumlah dihitung dari data), ukuran, warna, rentang harga (input min dan maks), ketersediaan	P0
C-06	Tombol "Terapkan Filter" dan "Reset Semua"; filter tersimpan di query URL	P0
C-07	Paginasi 9 produk per halaman; teks "Menampilkan 1–9 dari N busana" dan jumlah halaman dihitung otomatis	P0
C-08	Toggle tampilan grid dan daftar	P2
C-09	Tiga blok jaminan di bagian bawah	P1
C-10	Keadaan kosong: "Tidak ada produk yang cocok" dengan tombol reset	P1
8.4 Detail Produk
ID	Persyaratan	Prioritas
D-01	Breadcrumb dan galeri: empat thumbnail, gambar utama berganti saat thumbnail diklik, label bahan, label seri	P0
D-02	Tombol zoom (modal gambar besar) dan "Detail Busana"	P2
D-03	SKU, indikator stok, judul, rating, jumlah ulasan, jumlah terjual	P0
D-04	Harga, harga coret, badge diskon (dihitung otomatis), teks cicilan 3x (harga dibagi 3)	P0
D-05	Pilihan warna (swatch + nama); mengganti warna mengganti label dan, bila ada, gambar	P0
D-06	Pilihan ukuran S/M/L/XL; ukuran habis dinonaktifkan; catatan ukuran model	P0
D-07	Tautan Panduan Ukuran membuka modal berisi tabel ukuran	P1
D-08	Stepper jumlah (minimal 1, maksimal stok)	P0
D-09	Tombol wishlist (toggle)	P1
D-10	"Tambah ke Keranjang" menambah item, memperbarui badge, dan menampilkan toast; "Beli Sekarang" menambah item lalu membuka checkout	P0
D-11	Tiga blok jaminan (Kirim Cepat, Tukar 7 Hari, Penjahit Lokal)	P1
D-12	Tab "Karakter & Esensi Siluet", "Detail Ukuran & Dimensi", "Ulasan Terverifikasi" berpindah tanpa muat ulang	P0
D-13	"Padukan Dengan": carousel produk lain dengan tombol "Tambah Cepat" (memakai varian default)	P1
D-14	Validasi: warna dan ukuran harus dipilih sebelum menambah ke keranjang; pesan error jelas	P0
8.5 Keranjang
ID	Persyaratan	Prioritas
K-01	Indikator tiga langkah: Keranjang, Pengiriman, Pembayaran	P0
K-02	Banner progres gratis ongkir: jumlah hemat dan bar progres, mengikuti voucher dan ambang yang ditetapkan	P1
K-03	Daftar item: foto, koleksi, nama, warna, ukuran, SKU, stepper jumlah, harga per baris, harga satuan	P0
K-04	Aksi "Pindah ke Wishlist" dan "Hapus"	P0
K-05	Kupon: input kode, "Terapkan Voucher", chip voucher aktif yang bisa dihapus, pesan error bila kode salah	P0
K-06	Ringkasan: subtotal, estimasi ongkir, kemasan ramah lingkungan, PPN 11% (termasuk), total akhir, hemat	P0
K-07	"Lanjut ke Checkout" (dinonaktifkan bila keranjang kosong), "Tambah Catatan Pesanan" (accordion), "Kembali Jelajahi Katalog"	P0
K-08	Keranjang kosong: ilustrasi dan tombol ke katalog	P0
K-09	Data keranjang bertahan setelah refresh (localStorage)	P0
8.6 Checkout
ID	Persyaratan	Prioritas
CO-01	Informasi kontak: email dan nomor WhatsApp dari akun demo, centang notifikasi WhatsApp	P0
CO-02	Alamat pengiriman: kartu alamat utama dan kolom instruksi kurir yang bisa diisi; tombol ubah alamat (P2)	P0
CO-03	Pilihan kurir (radio): Promo Bebas Ongkir Reguler, SiCepat/JNE Reguler, GoSend/GrabExpress, J&T Cargo, tarif tetap dari data	P0
CO-04	Metode pembayaran: Virtual Account (pilihan bank BCA, Mandiri, BNI, BRI), QRIS, Kartu Kredit/Debit (tampilan saja), COD	P0 untuk VA BCA dan QRIS; lainnya P2
CO-05	Ringkasan pesanan di kanan (sticky) dan kolom voucher yang tersinkron dengan keranjang	P0
CO-06	Total tagihan dihitung ulang saat kurir berubah	P0
CO-07	"Bayar Sekarang": validasi, buat pesanan (ID, waktu, item, kurir, metode, total) dan simpan, lalu arahkan ke halaman pembayaran	P0
CO-08	Blok jaminan keamanan dan bantuan konsultasi ukuran (tautan WhatsApp contoh)	P2
8.7 Pembayaran BCA Virtual Account dan QRIS
ID	Persyaratan	Prioritas
P-01	Tampilkan nomor pesanan, tanggal, dan status "Menunggu Pembayaran"	P0
P-02	Penanda jelas bahwa ini simulasi: label di stepper dan peringatan di kartu	P0
P-03	VA: batas waktu, nomor VA contoh, tombol Salin (clipboard), nama penerima, total, 4 langkah cara bayar	P0
P-04	QRIS: gambar QR contoh berlabel "Contoh", nama merchant, referensi, total, masa berlaku 30 menit, 3 langkah	P0
P-05	Tombol "Cek Status Pembayaran": menampilkan animasi singkat, lalu status berubah menjadi dibayar dan menuju halaman konfirmasi (cara simulasi dijelaskan di bagian 10)	P0
P-06	Ringkasan pesanan, alamat, dan pengiriman pada kolom kanan	P0
P-07	Hitung mundur batas bayar	P2
P-08	Bila pesanan tidak ditemukan, tampilkan halaman "Pesanan tidak ditemukan"	P1
8.8 Konfirmasi Pembayaran Berhasil
ID	Persyaratan	Prioritas
S-01	Sapaan "Terima kasih, Artika", nomor pesanan, tanggal	P0
S-02	Kartu konfirmasi: metode, waktu bayar, referensi pembayaran, total dibayar, catatan bahwa tidak ada dana nyata	P0
S-03	Timeline: Dikonfirmasi (aktif), Disiapkan, Dikirim	P1
S-04	Alamat dan pengiriman, email konfirmasi	P0
S-05	Tombol "Lihat Pesanan" dan "Lanjut Belanja"; keranjang dikosongkan setelah pembayaran berhasil	P0
9. Aturan Bisnis dan Keputusan Desain
Beberapa bagian mockup tidak konsisten. Untuk implementasi, gunakan keputusan berikut (satu sumber data untuk semua halaman):
Topik	Keputusan
Nama dan varian produk	Semua halaman memakai data dari products.ts; item keranjang menyimpan productId, warna, ukuran, jumlah
Harga Pleated Studio Trousers	Rp 389.000 di seluruh halaman
Ongkir reguler	Normal Rp 22.000; gratis bila voucher KARSAFREESHIP aktif; jumlah hemat ditampilkan Rp 22.000
Tarif kurir lain	SiCepat/JNE Reguler Rp 18.000, GoSend/GrabExpress Rp 35.000, J&T Cargo Rp 25.000
PPN	11%, sudah termasuk dalam harga; tampil sebagai "Termasuk"
Biaya layanan	Rp 0
Jumlah hasil katalog	Dihitung dari data; paginasi 9 per halaman
Stepper	Keranjang (1), Pengiriman & Bayar (2), Selesai (3) di semua halaman
Badge keranjang	Total kuantitas seluruh item
Format ID pesanan	KRS-DEMO-DDMMYY ditambah akhiran acak bila perlu
Voucher	KARSAFREESHIP (gratis ongkir). Opsional: KARSA10 (diskon 10%)
Gambar	Pakai foto bebas hak cipta (Unsplash/Pexels) atau gambar dari mockup; pastikan tidak ada tangkapan layar situs lain
10. Simulasi Pembayaran
•	Saat "Bayar Sekarang", pesanan disimpan dengan status menunggu_pembayaran.
•	Halaman pembayaran menampilkan nomor VA tetap 80777 0000 0000 0000 atau QR contoh.
•	"Cek Status Pembayaran" memunculkan loading 1–2 detik. Agar dosen bisa melihat kedua kondisi, klik pertama menampilkan pesan "Belum ada pembayaran diterima", dan klik kedua (atau tombol tersembunyi "Simulasikan Pembayaran" pada mode demo) mengubah status menjadi dibayar, mencatat waktu dan referensi PAY-DEMO-xxxxxx, lalu membuka halaman konfirmasi.
•	Halaman konfirmasi hanya dapat dibuka bila status dibayar; bila belum, arahkan kembali ke halaman pembayaran.
•	Semua halaman pembayaran wajib memuat label bahwa ini simulasi dan bukan transaksi nyata.
11. Model Data
type Product = {
  id: string; slug: string; name: string; sku: string;
  category: "atasan" | "bawahan" | "luaran" | "aksesoris";
  material: string; price: number; compareAtPrice?: number;
  rating: number; reviewCount: number; sold: number;
  labels: string[]; images: string[]; description: string;
  variants: { color: string; hex: string; sizes: { size: string; stock: number }[] }[];
};

type CartItem = { productId: string; color: string; size: string; qty: number };

type Order = {
  id: string; createdAt: string; status: "menunggu_pembayaran" | "dibayar" | "kedaluwarsa";
  items: CartItem[]; voucher?: string; courier: string; shippingCost: number;
  paymentMethod: "va_bca" | "qris" | "va_lain" | "kartu" | "cod";
  subtotal: number; total: number; paidAt?: string; paymentRef?: string;
  customer: { name: string; email: string; phone: string; address: string; courierNote?: string };
};
Data awal (seed) minimal 12 produk, termasuk yang terlihat pada mockup:
Produk	Kategori	Harga
Karsa Linen Oversized Shirt (Olive Grey)	Atasan	Rp 349.000 (coret Rp 410.000)
Kemeja Kerah Terbuka Linen	Atasan	Rp 389.000 (coret Rp 459.000)
Kaos Kotak Boxy Heavyweight 24s	Atasan	Rp 219.000
Pleated Studio Trousers	Bawahan	Rp 389.000
Celana Lipit Pleated Wide	Bawahan	Rp 479.000
Bermuda Short Twill Ringan	Bawahan	Rp 269.000
Utility Drawstring Shorts	Bawahan	Rp 269.000
Jaket Luaran Modular Kanvas	Luaran	Rp 549.000
Oversized Raw Linen Kimono	Luaran	Rp 629.000
Kemeja Mandar Poplin Monokrom	Atasan	Rp 349.000
Everyday Canvas Carrier Bag	Aksesoris	Rp 225.000
Architectural Leather Mules	Aksesoris	Rp 479.000
12. Struktur Proyek
karsa/
├─ app/
│  ├─ page.tsx                      # Beranda
│  ├─ katalog/page.tsx
│  ├─ produk/[slug]/page.tsx
│  ├─ keranjang/page.tsx
│  ├─ checkout/page.tsx
│  ├─ pembayaran/[orderId]/page.tsx
│  ├─ pesanan/[orderId]/berhasil/page.tsx
│  └─ layout.tsx
├─ components/   # Header, Footer, ProductCard, FilterPanel, Stepper, OrderSummary, ...
├─ data/products.ts
├─ store/cart.ts, store/orders.ts
├─ lib/format.ts, lib/pricing.ts
└─ public/images/
Fungsi harga dipusatkan di lib/pricing.ts (subtotal, ongkir, voucher, total) supaya semua halaman memakai hasil hitungan yang sama.
13. Persyaratan Non-Fungsional
•	Tampilan: palet krem, hitam, dan terakota; judul dan harga memakai font serif, isi memakai sans-serif; konsisten di semua halaman.
•	Responsif: diuji pada 1280 px, 768 px, dan 375 px.
•	Performa: gunakan next/image, gambar dikompres, Lighthouse Performance ≥ 80 di desktop.
•	Aksesibilitas dasar: alt text, label pada input, fokus keyboard terlihat, kontras teks memadai.
•	Kualitas kode: TypeScript tanpa any berlebihan, komponen dipakai ulang, ESLint tanpa error.
•	Peramban: Chrome dan Edge versi terbaru, Safari dan Firefox sebagai pengujian tambahan.
•	Keamanan dasar: tidak menyimpan data sensitif nyata; semua data hanya di browser pengguna.
•	Bahasa dan format: Bahasa Indonesia, mata uang Rp, tanggal dan jam WIB.
14. Rencana Pengerjaan (6 Minggu)
Minggu	Fokus	Hasil
1	Setup proyek, desain token (warna, font), komponen Header, Footer, ProductCard, products.ts	Repo siap, komponen dasar
2	Beranda dan Katalog (filter, sortir, paginasi)	2 halaman selesai
3	Detail Produk dan store keranjang	Tambah ke keranjang berfungsi
4	Keranjang dan Checkout, pricing.ts	Total konsisten, pesanan dibuat
5	Halaman VA, QRIS, dan Konfirmasi, simulasi pembayaran	Alur end-to-end
6	Responsif, pengujian, perbaikan bug, deploy, dokumentasi, latihan presentasi	Link publik dan laporan
Bila dikerjakan berkelompok, pembagian saran: (1) Beranda dan Katalog, (2) Detail Produk dan Keranjang, (3) Checkout, Pembayaran, dan Konfirmasi, (4) store, data, dan integrasi.
15. Pengujian
Skenario	Hasil yang diharapkan
Tambah produk tanpa memilih ukuran	Muncul pesan error, item tidak masuk keranjang
Ubah jumlah di keranjang	Subtotal dan total berubah, badge header ikut berubah
Terapkan KARSAFREESHIP	Ongkir menjadi Rp 0 dan chip voucher tampil
Kode voucher salah	Pesan error, total tidak berubah
Refresh halaman keranjang	Isi keranjang tetap ada
Filter kategori dan harga di katalog	Jumlah hasil dan paginasi menyesuaikan
Checkout dengan keranjang kosong	Diarahkan kembali ke keranjang atau katalog
Bayar via VA lalu cek status dua kali	Klik pertama belum dibayar, klik kedua berhasil dan menuju konfirmasi
Buka halaman konfirmasi sebelum bayar	Dialihkan ke halaman pembayaran
Total pada semua halaman	Sama persis (contoh: Rp 738.000 untuk dua item dengan gratis ongkir)
Ukuran layar 375 px	Tidak ada konten terpotong atau scroll horizontal
16. Deliverables
1.	Kode sumber di GitHub dengan riwayat commit yang jelas dan README.md (cara menjalankan, daftar fitur, tech stack, akun dan voucher demo).
2.	Website ter-deploy (link Vercel).
3.	Dokumen PRD ini dan, bila diminta, laporan atau diagram (use case, flowchart, ERD sederhana dari model data).
4.	Slide presentasi dan skenario demo 5–10 menit (alur belanja dari beranda hingga konfirmasi).
17. Kriteria Penerimaan
•	Seluruh persyaratan P0 pada bagian 8 berfungsi.
•	Alur Beranda → Katalog → Detail → Keranjang → Checkout → Bayar → Konfirmasi dapat diselesaikan tanpa error di desktop dan ponsel.
•	Harga dan total konsisten di semua halaman dan sesuai aturan pada bagian 9.
•	Tampilan sesuai mockup (warna, tipografi, tata letak) dengan selisih yang wajar.
•	Semua halaman pembayaran menandai bahwa ini simulasi.
•	Website dapat diakses lewat link publik dan kode tersedia di GitHub.
18. Risiko dan Mitigasi
Risiko	Dampak	Mitigasi
Waktu tidak cukup untuk semua fitur	Tugas tidak selesai	Kerjakan P0 lebih dulu, P2 hanya bila ada waktu
Ketidakkonsistenan data antarhalaman	Total salah, nilai berkurang	Satu sumber data dan satu fungsi pricing.ts
Kurang menguasai Next.js	Pengerjaan lambat	Mulai dengan tutorial resmi App Router; jika perlu pakai HTML, CSS, JS murni
Gambar tidak tersedia atau bermasalah hak cipta	Tampilan kosong	Gunakan Unsplash/Pexels atau gambar yang sudah ada pada mockup
Bug localStorage saat SSR	Error hidrasi	Baca store hanya di komponen klien (use client)
19. Asumsi dan Batasan
•	Pengguna selalu dianggap login sebagai akun demo (Artika Wibowo).
•	Tidak ada transaksi nyata dan tidak ada server atau database; data hilang bila localStorage dihapus.
•	Menu Koleksi dan Tentang Kami hanya halaman placeholder; Jurnal berisi tulisan statis.
•	Desain mengacu pada mockup; perbedaan kecil pada detail piksel dapat diterima.
