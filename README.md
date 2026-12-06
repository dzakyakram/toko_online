# KARSA — Prototipe E-commerce Busana Serat Alami

Prototipe website e-commerce KARSA untuk tugas kuliah. Semua transaksi tetap **simulasi**: tidak ada uang nyata dan tidak ada payment gateway. Produk disimpan statis di `data/products.ts`, sedangkan akun, alamat, keranjang, wishlist, dan pesanan disimpan di **Supabase** (Postgres + Auth). Tamu tetap bisa menjelajah, menambah ke keranjang, dan menyimpan wishlist secara lokal; checkout mewajibkan login.

## Tech Stack

| Lapisan | Pilihan |
| --- | --- |
| Framework | Next.js 14 (App Router) |
| Bahasa | TypeScript |
| Styling | Tailwind CSS |
| Font | Playfair Display + Inter via `next/font` |
| Ikon | lucide-react |
| State klien | Zustand dengan middleware `persist` |
| Auth & database | Supabase Auth + Postgres + RLS |
| Validasi | Zod |
| Data produk | `data/products.ts` (30 produk) |
| Deploy | Vercel |

## Menyiapkan Supabase

1. Buat project baru di [supabase.com](https://supabase.com), pilih region terdekat (Singapore).
2. Buka **SQL Editor**, jalankan seluruh isi `supabase/migrations/0001_init.sql`. Skrip ini membuat tabel `profiles`, `addresses`, `cart_items`, `wishlist_items`, `orders`, `order_items`, trigger profil otomatis, RLS, `GRANT` untuk peran `authenticated`, dan fungsi simulasi pembayaran `check_payment`. RLS membatasi setiap baris milik pengguna, sedangkan `GRANT` memberi izin dasar tabel — keduanya diperlukan.
3. Buka **Authentication → Providers → Email**, lalu **matikan Confirm email** agar pendaftaran langsung masuk tanpa verifikasi email.
4. Buka **Authentication → URL Configuration**, tambahkan:
   - `http://localhost:3000/auth/callback`
   - `https://domain-produksi-kamu/auth/callback`
5. Buka **Project Settings → API**, salin **Project URL** dan **anon/publishable key**.
6. Salin `.env.example` menjadi `.env.local`, lalu isi:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

Jangan pernah memakai **service role key** di aplikasi, di `.env` yang ikut ter-commit, atau sebagai variabel `NEXT_PUBLIC_*`. Kunci itu melewati RLS.

7. Jalankan aplikasi, buka `/daftar`, lalu buat akunmu sendiri. Tidak ada akun demo bawaan; setiap akun baru otomatis mendapat baris `profiles` lewat trigger `handle_new_user`.

   Akun juga bisa dibuat lewat **Authentication → Users → Add user**, tetapi pendaftaran lewat `/daftar` lebih mudah karena nama dan nomor WhatsApp langsung masuk ke profil.

Jika `.env.local` belum diisi, halaman publik tetap tampil, tetapi halaman yang butuh akun akan mengarah ke `/masuk` dengan pemberitahuan konfigurasi.

### Alur atur ulang kata sandi

Supabase Free tidak mengizinkan edit template email kecuali memakai custom SMTP atau upgrade ke Pro. Karena itu aplikasi memakai **implicit flow** khusus untuk permintaan reset:

- `getPasswordResetClient()` mengirim email reset dengan implicit flow.
- Tautan bawaan Supabase mengarah ke `/auth/callback#access_token=...&refresh_token=...&type=recovery`.
- `/auth/callback` membaca fragment tersebut, memanggil `setSession`, membersihkan token dari address bar, lalu membuka `/atur-ulang-sandi`.

Karena token berada di URL, tautan tetap bisa dibuka di browser/perangkat lain. Halaman callback juga tetap mendukung `?code=` (PKCE) dan `?token_hash=` bila nanti custom SMTP/Pro dipakai dan template diubah menjadi:

```html
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery&next=/atur-ulang-sandi">Atur ulang kata sandi</a>
```

Pastikan `/auth/callback` sudah ada di daftar **Redirect URLs** Supabase.

## Menjalankan Proyek

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Untuk produksi:

```bash
npm run build
npm run start
```

Pemeriksaan kode:

```bash
npm run lint
npm run typecheck
npm test
```

`npm test` menjalankan Vitest untuk perhitungan harga & voucher, format rupiah/tanggal/hitung mundur, data produk, store tamu, serta validasi auth/alamat/pesanan dan keamanan parameter `?next=`.

## Halaman

| Halaman | Rute | Akses |
| --- | --- | --- |
| Beranda | `/` | Publik |
| Katalog (filter, sortir, paginasi 9/item) | `/katalog` | Publik |
| Detail Produk | `/produk/[slug]` | Publik |
| Keranjang | `/keranjang` | Publik / tamu |
| Wishlist | `/wishlist` | Publik / tamu |
| Masuk | `/masuk` | Publik |
| Daftar | `/daftar` | Publik |
| Lupa kata sandi | `/lupa-sandi` | Publik |
| Atur ulang kata sandi | `/atur-ulang-sandi` | Tautan email |
| Checkout | `/checkout` | Wajib login |
| Pembayaran VA BCA / QRIS | `/pembayaran/[orderId]` | Wajib login |
| Konfirmasi Berhasil | `/pesanan/[orderId]/berhasil` | Wajib login |
| Pesanan Saya | `/pesanan` | Wajib login |
| Akun Saya | `/akun` | Wajib login |
| Profil | `/akun/profil` | Wajib login |
| Daftar Alamat | `/akun/alamat` | Wajib login |
| Jurnal Studio (4 tulisan statis) | `/jurnal`, `/jurnal/[slug]` | Publik |
| Koleksi & Tentang Kami | `/koleksi`, `/tentang` | Publik |

Middleware memeriksa sesi memakai `supabase.auth.getUser()` pada `/checkout`, `/pembayaran/*`, `/pesanan/*`, dan `/akun/*`. Tamu diarahkan ke `/masuk?next=<rute>`. Pengguna yang sudah login dan membuka `/masuk` atau `/daftar` diarahkan ke `/akun`.

## Akun, Alamat & Voucher

- **Akun:** Tidak ada kredensial demo bawaan. Buat akun lewat `/daftar`, lalu masuk dengan email dan kata sandi tersebut.
- **Alamat toko/studio:** Jl. Brigjen Katamso Gg. Lampu I No.167, Kampung Baru, Medan Maimun, Medan City, North Sumatra 20218 (ditampilkan di Beranda & footer).
- **Titik peta toko:** `3.5596666627475066, 98.68544690616882` — dipakai embed Google Maps dan tautan Petunjuk Arah di Beranda.
- **Alamat pembeli:** Ditambahkan sendiri lewat `/akun/alamat` setelah login (contoh: Jakarta Selatan). Alamat pembeli sengaja terpisah dari alamat studio.
- **Voucher:**
  - `KARSAFREESHIP` — ongkir menjadi Rp 0 untuk kurir Promo (hemat Rp 22.000).
  - `KARSA10` — diskon 10% dari subtotal.
- **Kurir:** Promo Bebas Ongkir Reguler (Rp 22.000), SiCepat (Rp 18.000), GoSend/GrabExpress (Rp 35.000), J&T Cargo (Rp 25.000).
- **Metode bayar yang dapat dipilih:** Virtual Account BCA dan QRIS. Metode lain ditampilkan sebagai "Segera hadir".
- **Lupa kata sandi:** halaman `/lupa-sandi` memakai `resetPasswordForEmail` dengan implicit flow, sehingga tautan bawaan Supabase bisa dibuka lintas browser/perangkat tanpa perlu mengedit template. Agar tautan benar-benar terkirim, isi **Authentication → SMTP Settings** dengan SMTP sendiri; tanpa SMTP, Supabase memakai layanan email bawaan yang punya batas kirim ketat. Gunakan alamat aktif (misalnya Gmail) saat menguji alur ini.

## Skenario Demo Singkat

1. Beranda → **Jelajahi Koleksi** → filter kategori/ukuran/warna, coba sortir dan paginasi.
2. Buka produk → pilih warna & ukuran → **Tambah ke Keranjang** (muncul toast, badge bertambah). Tamu boleh menambah ke keranjang dan wishlist.
3. Keranjang → ubah jumlah, pakai voucher `KARSAFREESHIP`, lihat total.
4. **Lanjut ke Checkout** → diarahkan ke `/masuk?next=/checkout` bila belum login.
5. Masuk dengan akun yang sudah dibuat → keranjang tamu otomatis digabung ke keranjang akun.
6. Checkout → pilih alamat (tambahkan dulu di `/akun/alamat` bila kosong), pilih kurir dan metode (VA BCA atau QRIS) → **Bayar Sekarang**.
7. Halaman pembayaran → klik **Cek Status Pembayaran**:
   - Klik pertama: muncul pesan "Belum ada pembayaran diterima".
   - Klik kedua: pembayaran lunas dan diarahkan ke halaman konfirmasi.
8. Halaman konfirmasi → keranjang akun sudah kosong → tombol **Lihat Pesanan** / **Lanjut Belanja**.

Pesanan tersimpan di akun, bukan di browser. Setelah logout, keranjang di memori dikosongkan, tetapi data keranjang, wishlist, alamat, dan pesanan tetap aman di database.

## Aturan Harga

Semua halaman memakai `lib/pricing.ts`, dan server action `createOrder` menghitung ulang total dari `cart_items` + `data/products.ts` agar angka dari klien tidak bisa dimanipulasi:

```
subtotal   = Σ (harga produk × jumlah)
diskon     = 10% subtotal bila voucher KARSA10
ongkir     = tarif kurir, atau Rp 0 bila voucher KARSAFREESHIP
total      = subtotal - diskon + ongkir
PPN 11%    = sudah termasuk, hanya ditampilkan
biaya jasa = Rp 0
```

Contoh: dua item Rp 349.000 + Rp 389.000 dengan `KARSAFREESHIP` → total **Rp 738.000** di keranjang, checkout, pembayaran, dan konfirmasi.

Nomor VA contoh: `80777 0000 0000 0000`. Format ID pesanan: `KRS-DEMO-DDMMYY-XXX`. Referensi bayar: `PAY-DEMO-XXXXXX`.

## Struktur Proyek

```
app/                  # halaman, route auth callback, dan server actions
components/           # Header, Footer, auth, alamat, checkout, pembayaran, dll.
data/products.ts      # 30 produk + helper kategori
data/journal.ts       # 4 tulisan Jurnal Studio
hooks/use-auth.ts     # hook sesi dari AuthProvider
lib/supabase/         # klien browser/server, middleware, mapper
lib/                  # types, constants, format, pricing, styles, validation
store/                # cart & wishlist tamu (akun tersinkron ke Supabase)
supabase/migrations/  # skema database, trigger, RLS, fungsi pembayaran
tests/                # tes otomatis (Vitest)
```

## Keamanan

- Semua tabel memakai RLS. Pengguna hanya bisa membaca dan mengubah baris miliknya (`auth.uid()`).
- Tabel `orders` sengaja tidak punya kebijakan `update`; status pembayaran hanya berubah lewat fungsi `check_payment` (security definer) yang memverifikasi kepemilikan pesanan.
- Total pesanan dihitung ulang di server; input klien hanya menentukan alamat, kurir, voucher, dan metode bayar.
- Parameter `?next=` hanya menerima jalur internal untuk mencegah open redirect.
- Pesan gagal login selalu "Email atau kata sandi salah" agar tidak membocorkan email terdaftar.

## Catatan

- Semua halaman pembayaran memuat label bahwa ini simulasi.
- Halaman konfirmasi hanya bisa dibuka bila status pesanan `dibayar`; jika belum, akan dialihkan ke halaman pembayaran.
- Foto berasal dari Unsplash dan diakses lewat `next/image` dengan `remotePatterns` di `next.config.mjs`. Butuh koneksi internet.
- Jika lupa kata sandi, tautan reset memakai email Supabase. Pastikan `/auth/callback` sudah masuk allowlist. Aplikasi memakai implicit flow agar tautan bawaan tetap bisa dibuka lintas perangkat; lihat **Alur atur ulang kata sandi**.
- Data produk dan stok tetap statis di `data/products.ts`; tidak ada tabel produk/stok di database. Stok hanya dipakai untuk tampilan dan validasi, dan **tidak berkurang** setelah pembelian karena transaksi hanya simulasi.
- Hitung mundur pembayaran juga hanya untuk tampilan: QRIS 30 menit, VA BCA 24 jam. Setelah lewat, pesanan ditandai **Kedaluwarsa** di UI dan tombol konfirmasi dinonaktifkan; kolom `status` di database tidak diubah.

## Animasi

- **Lenis**: smooth scroll global, disinkronkan dengan GSAP ticker (`components/smooth-scroll.tsx`).
- **GSAP + ScrollTrigger**: judul muncul per kata saat di-scroll (`components/split-heading.tsx`).
- **Motion**: animasi masuk dan hover kartu (`components/reveal.tsx`, `product-card.tsx`).
- Semua animasi menghormati pengaturan *reduced motion*.

## Catatan Perbaikan (v1.4)

- Login sungguhan dengan Supabase Auth: masuk, daftar, lupa sandi, atur ulang sandi, dan callback email.
- Middleware melindungi checkout, pembayaran, pesanan, dan akun.
- Profil, alamat, keranjang, wishlist, dan pesanan tersimpan per akun di Postgres dengan RLS.
- Keranjang tamu digabung ke keranjang akun saat login.
- Checkout memakai alamat tersimpan dan membuat pesanan lewat server action.
- Pembayaran simulasi lewat RPC `check_payment`: klik pertama belum, klik kedua lunas.
- Sapaan halaman konfirmasi memakai nama penerima dari pesanan, bukan nama tetap.

## Catatan Perbaikan (v1.3)

- **Tombol:** sistem tombol didesain ulang di `lib/styles.ts`: bentuk pill, tinggi minimal 52px, teks 13px, bayangan lembut, efek angkat saat hover, panah bergeser halus, dan efek tekan. Varian ringkas `btnSmPrimary` / `btnSmOutline` (40px) dipakai di wishlist, "Tambah Cepat", dan paginasi.
- **Konfigurasi Tailwind:** `tailwind.config.js` kini juga memindai `lib/` dan `hooks/`; tanpa ini kelas tombol di `lib/styles.ts` tidak ikut dibuat.
- **Bentuk seragam:** input, textarea (`textareaClass`), chip filter, dropdown urutan, toggle tampilan, dan tombol ukuran produk mengikuti bentuk bulat tombol.
- **Target sentuh:** ikon header (menu, wishlist, keranjang, pencarian seluler) minimal 44px; stepper jumlah diperbesar.
- **Jurnal Studio:** `/jurnal` dan `/jurnal/[slug]` kini berisi tulisan nyata (data statis), bukan halaman "Segera hadir".

## Catatan Perbaikan (v1.1)

- Voucher `KARSAFREESHIP` kini hanya menggratiskan kurir **Promo Bebas Ongkir**; kurir lain tetap berbayar. Kurir promo menampilkan **GRATIS** dengan harga coret.
- Batas bayar **Virtual Account 24 jam**, **QRIS 30 menit**. Hitung mundur mendukung format jam.
- Tombol memakai gaya kotak dan huruf kapital sesuai mockup.
- Kartu produk tampilan daftar diperbaiki.
- Komponen `SafeImage`: bila foto Unsplash gagal dimuat, area tetap tampil rapi.
