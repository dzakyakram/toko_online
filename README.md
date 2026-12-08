# KARSA — Prototipe E-commerce Busana Serat Alami

Prototipe website e-commerce KARSA untuk tugas kuliah. Produk disimpan statis di `data/products.ts`, sedangkan akun, alamat, keranjang, wishlist, dan pesanan disimpan di **Supabase** (Postgres + Auth). Pembayaran memakai **Midtrans Snap** (mode sandbox untuk demo) sehingga nominal QRIS/Virtual Account/e-wallet otomatis sama dengan total pesanan dan tidak ada uang nyata yang berpindah. Tamu tetap bisa menjelajah, menambah ke keranjang, dan menyimpan wishlist secara lokal; checkout mewajibkan login.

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
| Pembayaran | Midtrans Snap (sandbox/production lewat env) |
| Validasi | Zod |
| Data produk | `data/products.ts` (30 produk) |
| Deploy | Vercel |

## Menyiapkan Supabase

1. Buat project baru di [supabase.com](https://supabase.com), pilih region terdekat (Singapore).
2. Buka **SQL Editor**, jalankan `supabase/migrations/0001_init.sql`, lalu `0002_midtrans.sql`, lalu `0003_service_role_grants.sql`.
   - `0001` membuat tabel `profiles`, `addresses`, `cart_items`, `wishlist_items`, `orders`, `order_items`, trigger profil otomatis, RLS, `GRANT` untuk peran `authenticated`, dan fungsi simulasi lama `check_payment`.
   - `0002` menambah kolom token Midtrans serta RPC `set_order_payment_token` dan `apply_payment_result`. Status pembayaran hanya berubah lewat RPC ini (security definer), bukan update langsung dari klien.
   - `0003` memberi `service_role` hak baca/tulis tabel yang dibutuhkan webhook dan sinkronisasi pembayaran di server. Tanpa ini RPC bisa dipanggil tetapi pembacaan tabel dari server gagal.
   - RLS membatasi setiap baris milik pengguna, sedangkan `GRANT` memberi izin dasar tabel — keduanya diperlukan.
3. Buka **Authentication → Providers → Email**, lalu **matikan Confirm email** agar pendaftaran langsung masuk tanpa verifikasi email.
4. Buka **Authentication → URL Configuration**, tambahkan:
   - `http://localhost:3000/auth/callback`
   - `https://domain-produksi-kamu/auth/callback`
5. Buka **Project Settings → API**, salin **Project URL**, **anon/publishable key**, dan **service_role key**.
6. Salin `.env.example` menjadi `.env.local`, lalu isi:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>

# Midtrans (sandbox)
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxx
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxx
NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=false
# Opsional: "Signature Secret Key" dari dashboard Midtrans (beda dari Server Key).
# Bila kosong, webhook memverifikasi notifikasi lewat Status API memakai Server Key.
MIDTRANS_SIGNATURE_SECRET_KEY=

# Server-only: dipakai webhook & sinkronisasi status, jangan pernah NEXT_PUBLIC_*
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

Jangan pernah menaruh **service role key** atau **Midtrans server key** di `.env` yang ikut ter-commit maupun di variabel `NEXT_PUBLIC_*`. service role key melewati RLS dan server key bisa membuat transaksi atas nama merchant.

7. Jalankan aplikasi, buka `/daftar`, lalu buat akunmu sendiri. Tidak ada akun demo bawaan; setiap akun baru otomatis mendapat baris `profiles` lewat trigger `handle_new_user`.

   Akun juga bisa dibuat lewat **Authentication → Users → Add user**, tetapi pendaftaran lewat `/daftar` lebih mudah karena nama dan nomor WhatsApp langsung masuk ke profil.

Jika `.env.local` belum diisi, halaman publik tetap tampil, tetapi halaman yang butuh akun akan mengarah ke `/masuk` dengan pemberitahuan konfigurasi. Halaman pembayaran akan menampilkan pesan konfigurasi bila kunci Midtrans belum diisi.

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

## Menyiapkan Midtrans (Sandbox)

1. Daftar/login ke [dashboard Midtrans](https://dashboard.midtrans.com), pastikan berada di mode **Sandbox**.
2. Buka **Settings → Access Keys**, salin **Server Key** dan **Client Key** sandbox ke `.env.local` (lihat contoh di atas).
3. Buka **Settings → Payment Notification URL**, isi:
   - lokal: butuh tunnel publik (mis. ngrok) → `https://<tunnel>/api/payments/midtrans/notify`
   - produksi: `https://domain-kamu/api/payments/midtrans/notify`
4. Untuk mode produksi, ganti kunci sandbox dengan kunci production dan set `NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=true`.
5. Uji pembayaran dengan simulator sandbox Midtrans (QRIS/VA/e-wallet uji). Nominal akan otomatis sama dengan total pesanan.

Catatan: status order diperbarui lewat notifikasi server (webhook) yang memverifikasi `signature_key` SHA512 dan mencocokkan nominal dengan total order, lalu memanggil RPC `apply_payment_result`. Halaman pembayaran juga menyediakan tombol **Cek Status Pembayaran** yang mengambil status langsung dari API Midtrans sebagai cadangan bila webhook belum masuk.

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
npm run build
```

`npm test` menjalankan Vitest untuk perhitungan harga & voucher, format rupiah/tanggal/hitung mundur, data produk, store tamu, pemetaan status Midtrans, serta validasi auth/alamat/pesanan dan keamanan parameter `?next=`.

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
| Pembayaran (Midtrans Snap) | `/pembayaran/[orderId]` | Wajib login |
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
- **Metode bayar:** Midtrans Snap — di dalam popup tersedia QRIS, Virtual Account, e-wallet, dan metode lain yang diaktifkan di dashboard Midtrans. Nominal ditentukan server dari total pesanan, bukan dari klien.
- **Lupa kata sandi:** halaman `/lupa-sandi` memakai `resetPasswordForEmail` dengan implicit flow, sehingga tautan bawaan Supabase bisa dibuka lintas browser/perangkat tanpa perlu mengedit template. Agar tautan benar-benar terkirim, isi **Authentication → SMTP Settings** dengan SMTP sendiri; tanpa SMTP, Supabase memakai layanan email bawaan yang punya batas kirim ketat. Gunakan alamat aktif (misalnya Gmail) saat menguji alur ini.

## Skenario Demo Singkat

1. Beranda → **Jelajahi Koleksi** → filter kategori/ukuran/warna, coba sortir dan paginasi.
2. Buka produk → pilih warna & ukuran → **Tambah ke Keranjang** (muncul toast, badge bertambah). Tamu boleh menambah ke keranjang dan wishlist.
3. Keranjang → ubah jumlah, pakai voucher `KARSAFREESHIP`, lihat total.
4. **Lanjut ke Checkout** → diarahkan ke `/masuk?next=/checkout` bila belum login.
5. Masuk dengan akun yang sudah dibuat → keranjang tamu otomatis digabung ke keranjang akun.
6. Checkout → pilih alamat (tambahkan dulu di `/akun/alamat` bila kosong), kurir, dan **QRIS** atau **Virtual Account (Semua Bank)**, lalu klik **Bayar Sekarang**.
7. Halaman pembayaran otomatis membuka QRIS atau daftar bank Virtual Account di Snap embedded sesuai pilihan checkout → selesaikan pembayaran di simulator sandbox.
8. Status diperbarui otomatis lewat webhook (atau klik **Cek Status Pembayaran**) → halaman konfirmasi menampilkan pesanan lunas.
9. Halaman konfirmasi → keranjang akun sudah kosong → tombol **Lihat Pesanan** / **Lanjut Belanja**.

Pesanan tersimpan di akun, bukan di browser. Setelah logout, keranjang di memori dikosongkan, tetapi data keranjang, wishlist, alamat, dan pesanan tetap aman di database.

## Alur Pembayaran Midtrans

1. User memilih **QRIS** atau **Virtual Account (Semua Bank)** di checkout. Server menyimpan metode di order dan menghitung total dari `cart_items` + `data/products.ts`.
2. Saat halaman pembayaran terbuka, server membuat transaksi Midtrans Snap dengan `gross_amount = total order` dan `enabled_payments` sesuai metode yang tersimpan (`other_qris` atau `bank_transfer`), lalu menyimpan token lewat RPC `set_order_payment_token`.
3. Snap embedded otomatis menampilkan QRIS atau daftar bank Virtual Account. Pesanan `midtrans` lama masih bisa memilih metode di halaman pembayaran jika belum punya token.
4. Nominal tagihan otomatis sesuai total pesanan.
5. Midtrans mengirim notifikasi ke `POST /api/payments/midtrans/notify`.
6. Webhook memverifikasi signature SHA512, mencocokkan `gross_amount` dengan total order, lalu memanggil RPC `apply_payment_result` (idempoten).
7. Halaman pembayaran memantau status dan mengarahkan ke halaman berhasil setelah lunas.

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

Format ID pesanan: `KRS-DEMO-DDMMYY-XXX`. Referensi bayar diisi dari `transaction_id` Midtrans saat pembayaran terverifikasi.

## Struktur Proyek

```
app/                  # halaman, route auth callback, API webhook, dan server actions
components/           # Header, Footer, auth, alamat, checkout, pembayaran, dll.
data/products.ts      # 30 produk + helper kategori
data/journal.ts       # 4 tulisan Jurnal Studio
hooks/use-auth.ts     # hook sesi dari AuthProvider
lib/supabase/         # klien browser/server/admin, middleware, mapper
lib/midtrans/         # konfigurasi Snap, pembuatan transaksi, verifikasi webhook
lib/                  # types, constants, format, pricing, styles, validation
store/                # cart & wishlist tamu (akun tersinkron ke Supabase)
supabase/migrations/  # skema database, trigger, RLS, RPC pembayaran
tests/                # tes otomatis (Vitest)
```

## Keamanan

- Semua tabel memakai RLS. Pengguna hanya bisa membaca dan mengubah baris miliknya (`auth.uid()`).
- Tabel `orders` sengaja tidak punya kebijakan `update`; status pembayaran hanya berubah lewat RPC security definer (`apply_payment_result`) yang dipanggil server setelah verifikasi Midtrans.
- RPC `apply_payment_result` hanya dieksekusi oleh `service_role`; `set_order_payment_token` hanya oleh pemilik pesanan.
- Webhook Midtrans memverifikasi signature SHA512 dan mencocokkan nominal dengan total order sebelum mengubah status.
- Total pesanan dihitung ulang di server; input klien hanya menentukan alamat, kurir, voucher, dan metode bayar.
- Parameter `?next=` hanya menerima jalur internal untuk mencegah open redirect.
- Pesan gagal login selalu "Email atau kata sandi salah" agar tidak membocorkan email terdaftar.

## Catatan

- Pembayaran berjalan di **mode sandbox Midtrans** untuk demo; tidak ada uang nyata. Untuk produksi, ganti kunci dan set `NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=true` serta daftarkan Notification URL produksi.
- Halaman konfirmasi hanya bisa dibuka bila status pesanan `dibayar`; jika belum, akan dialihkan ke halaman pembayaran.
- Foto berasal dari Unsplash dan diakses lewat `next/image` dengan `remotePatterns` di `next.config.mjs`. Butuh koneksi internet.
- Jika lupa kata sandi, tautan reset memakai email Supabase. Pastikan `/auth/callback` sudah masuk allowlist. Aplikasi memakai implicit flow agar tautan bawaan tetap bisa dibuka lintas perangkat; lihat **Alur atur ulang kata sandi**.
- Data produk dan stok tetap statis di `data/products.ts`; tidak ada tabel produk/stok di database. Stok hanya dipakai untuk tampilan dan validasi, dan **tidak berkurang** setelah pembelian.
- Hitung mundur pembayaran hanya untuk tampilan: pesanan baru memakai jendela 24 jam (default kedaluwarsa Snap), sedangkan data lama QRIS 30 menit dan VA BCA 24 jam. Setelah lewat, pesanan ditandai **Kedaluwarsa** di UI dan tombol bayar dinonaktifkan. Status `kedaluwarsa` juga bisa masuk dari webhook Midtrans (`transaction_status = expire`).

## Animasi

- **Lenis**: smooth scroll global, disinkronkan dengan GSAP ticker (`components/smooth-scroll.tsx`).
- **GSAP + ScrollTrigger**: judul muncul per kata saat di-scroll (`components/split-heading.tsx`).
- **Motion**: animasi masuk dan hover kartu (`components/reveal.tsx`, `product-card.tsx`).
- Semua animasi menghormati pengaturan *reduced motion*.

## Catatan Perbaikan (v1.5)

- Pembayaran simulasi diganti **Midtrans Snap** (sandbox) dengan pembayaran tertanam di halaman; pilihan metode dibatasi **QRIS** dan **Virtual Account** (kartu/COD/e-wallet tidak ditampilkan) dan nominal otomatis dari total pesanan.
- Webhook `POST /api/payments/midtrans/notify` memverifikasi signature dan nominal, lalu memperbarui status lewat RPC `apply_payment_result` (idempoten).
- Server action `createMidtransPayment` membuat/mengambil ulang token Snap sesuai metode checkout; halaman pembayaran punya tombol sinkronisasi status.
- Migrasi `0002_midtrans.sql` menambah kolom token dan mengunci hak eksekusi RPC pembayaran.
- Update `.env.example` dan README untuk kunci Midtrans serta `SUPABASE_SERVICE_ROLE_KEY` (server-only).

## Catatan Perbaikan (v1.4)

- Login sungguhan dengan Supabase Auth: masuk, daftar, lupa sandi, atur ulang sandi, dan callback email.
- Middleware melindungi checkout, pembayaran, pesanan, dan akun.
- Profil, alamat, keranjang, wishlist, dan pesanan tersimpan per akun di Postgres dengan RLS.
- Keranjang tamu digabung ke keranjang akun saat login.
- Checkout memakai alamat tersimpan dan membuat pesanan lewat server action.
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
