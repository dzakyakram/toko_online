# Rancangan Fitur Login – KARSA (Supabase + Vercel)

**Versi:** 2.1 (Supabase + Vercel) · **Tanggal:** 3 Desember 2026 · **Basis:** kode proyek Next.js KARSA saat ini. Dokumen ini menggantikan versi 1.0 yang memakai login simulasi di localStorage. Versi 2.1 memuat keputusan final untuk poin-poin yang sebelumnya terbuka (lihat §14).

## 1. Tujuan

Saat ini semua pengguna dianggap Artika Wibowo: nama, email, nomor WhatsApp, dan alamat tertulis tetap di `lib/constants.ts`, sedangkan keranjang, wishlist, dan pesanan tersimpan per browser. Dengan Supabase, login menjadi sungguhan dan data tersimpan di database Postgres, sehingga:

- pengguna bisa daftar dan masuk dengan akun sendiri, dan datanya tetap ada saat ganti perangkat,
- checkout terisi otomatis dari profil dan alamat tersimpan,
- keranjang, wishlist, dan pesanan terikat ke akun dan tidak bisa dibaca akun lain,
- halaman checkout, pesanan, dan akun hanya terbuka setelah login,
- aplikasi bisa dibuka lewat link publik Vercel saat presentasi.

## 2. Keputusan Teknologi

| Komponen | Pilihan | Alasan |
| --- | --- | --- |
| Auth | Supabase Auth (email + kata sandi) | Hash kata sandi dan cookie sesi diurus Supabase |
| Database | Postgres di Supabase | Satu layanan untuk auth dan data, gratis untuk skala tugas |
| Akses data | `@supabase/supabase-js` + `@supabase/ssr` | Tanpa Prisma dan tanpa Auth.js |
| Keamanan data | Row Level Security (RLS) | Pengguna hanya bisa membaca dan mengubah barisnya sendiri |
| Validasi | zod | Skema dipakai ulang di form dan server action |
| Data produk | Tetap di `data/products.ts` | 15 produk statis, tidak ada admin; struktur varian/galeri sudah dipakai katalog dan pricing. Evaluasi ulang hanya jika ada CMS |
| Hosting | Vercel | Deploy otomatis dari GitHub |

Perubahan dari versi 1.0: store `auth` di localStorage, hash Web Crypto, dan komponen `RequireAuth` digantikan Supabase Auth dan `middleware.ts`.

## 3. Cakupan

**Termasuk (P0):** daftar, masuk, keluar, sesi bertahan setelah refresh, proteksi halaman lewat middleware, profil dasar, alamat tersimpan, keranjang, wishlist, dan pesanan per akun, tujuan kembali setelah login (`?next=`), **gabung keranjang tamu ke akun saat login** (wajib, karena checkout hanya untuk pengguna login).

**Sebaiknya ada (P1):** ubah profil dan kata sandi, tombol tampil/sembunyi kata sandi, lupa kata sandi lewat email Supabase.

**Opsional (P2):** hapus akun. (Verifikasi email dan login Google tidak termasuk — keputusan final di §14.)

**Di luar cakupan:** peran admin, 2FA, pembayaran sungguhan (simulasi bayar tetap dipakai), verifikasi email, login Google, diagram ERD terpisah.

**Keputusan presentasi:** checkout wajib login; verifikasi email dimatikan agar daftar langsung masuk; data produk tetap di kode; tidak ada diagram ERD.

## 4. Alur Pengguna

1. **Tamu** boleh melihat Beranda, Katalog, Detail Produk, serta menambah ke keranjang dan wishlist (disimpan lokal).
2. **Checkout wajib login.** Saat menekan **Lanjut ke Checkout** atau **Beli Sekarang** tanpa login, pengguna diarahkan ke `/masuk?next=/checkout` (tidak ada checkout sebagai tamu).
3. Setelah login, pengguna kembali ke tujuan dan **keranjang tamu wajib digabung** ke keranjang akun di database (P0).
4. Checkout terisi dari profil dan alamat utama; pengguna bisa memilih atau menambah alamat.
5. Pesanan disimpan ke tabel `orders` atas nama pengguna dan muncul di `/pesanan`.
6. **Keluar** mengembalikan pengguna ke Beranda; keranjang akun tetap tersimpan di database.

## 5. Halaman Baru

| Rute | Isi | Prioritas |
| --- | --- | --- |
| `/masuk` | Form email + kata sandi, tautan ke daftar, tombol "Masuk sebagai akun demo" | P0 |
| `/daftar` | Nama lengkap, email, nomor WhatsApp, kata sandi, konfirmasi kata sandi | P0 |
| `/akun` | Ringkasan profil, tautan ke pesanan dan wishlist, tombol keluar | P0 |
| `/akun/alamat` | Daftar alamat: tambah, ubah, hapus, jadikan utama | P0 |
| `/akun/profil` | Ubah nama, nomor WhatsApp, kata sandi | P1 |
| `/lupa-sandi` dan `/atur-ulang-sandi` | Kirim email reset dan form kata sandi baru | P1 |
| `/auth/callback` | Route handler untuk menukar kode Supabase menjadi sesi | P0 |

Gaya visual mengikuti desain yang ada: latar krem, kartu putih, judul serif dengan `SplitHeading`, tombol hitam kotak berhuruf kapital, aksen terakota untuk error dan tautan.

## 6. Rancangan Teknis

### 6.1 Skema database (SQL)

Jalankan di Supabase → SQL Editor, atau simpan sebagai `supabase/migrations/0001_init.sql`.

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  recipient text not null,
  phone text not null,
  street text not null,
  city text not null,
  province text not null,
  postal_code char(5) not null,
  courier_note text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  color text not null,
  size text not null,
  qty int not null check (qty > 0),
  unique (user_id, product_id, color, size)
);

create table public.wishlist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  primary key (user_id, product_id)
);

create table public.orders (
  id text primary key,
  user_id uuid not null references auth.users(id),
  status text not null default 'menunggu_pembayaran'
    check (status in ('menunggu_pembayaran', 'dibayar', 'kedaluwarsa')),
  payment_method text not null,
  courier text not null,
  voucher text,
  subtotal int not null,
  shipping_cost int not null,
  total int not null,
  customer jsonb not null,
  check_count int not null default 0,
  payment_ref text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text not null,
  color text not null,
  size text not null,
  qty int not null,
  unit_price int not null
);
```

`orders.customer` menyimpan salinan (snapshot) nama, email, nomor, dan alamat saat pesanan dibuat, sehingga pesanan lama tidak berubah bila profil diedit.

### 6.2 Profil otomatis saat daftar

```sql
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', ''),
          new.raw_user_meta_data->>'phone');
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

Form daftar mengirim nama dan nomor lewat `options.data` pada `supabase.auth.signUp()`.

### 6.3 Row Level Security

```sql
alter table public.profiles       enable row level security;
alter table public.addresses      enable row level security;
alter table public.cart_items     enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;

create policy "profil sendiri" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "alamat sendiri" on public.addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "keranjang sendiri" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "wishlist sendiri" on public.wishlist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "lihat pesanan sendiri" on public.orders
  for select using (auth.uid() = user_id);
create policy "buat pesanan sendiri" on public.orders
  for insert with check (auth.uid() = user_id);
create policy "lihat item pesanan sendiri" on public.order_items
  for select using (exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = auth.uid()));
create policy "buat item pesanan sendiri" on public.order_items
  for insert with check (exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = auth.uid()));
```

Tabel `orders` sengaja **tidak** punya kebijakan `update`. Status pembayaran hanya bisa berubah lewat fungsi di bawah, sehingga pengguna tidak bisa menandai pesanannya lunas sendiri.

### 6.4 Simulasi pembayaran lewat fungsi

```sql
create function public.check_payment(p_order_id text) returns text
language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders
    where id = p_order_id and user_id = auth.uid();
  if not found then return 'tidak_ditemukan'; end if;
  if o.status = 'dibayar' then return 'lunas'; end if;
  if o.check_count + 1 >= 2 then
    update public.orders
      set check_count = check_count + 1, status = 'dibayar',
          paid_at = now(), payment_ref = 'PAY-DEMO-' || upper(substr(md5(random()::text), 1, 6))
      where id = p_order_id;
    return 'lunas';
  end if;
  update public.orders set check_count = check_count + 1 where id = p_order_id;
  return 'belum';
end; $$;
```

Aturan simulasi tetap sama: klik pertama "Belum ada pembayaran", klik kedua lunas. Dipanggil dengan `supabase.rpc('check_payment', { p_order_id })`.

### 6.5 Klien Supabase dan sesi

| File | Fungsi |
| --- | --- |
| `lib/supabase/client.ts` | `createBrowserClient()` untuk komponen klien |
| `lib/supabase/server.ts` | `createServerClient()` dengan cookie untuk server component dan server action |
| `lib/supabase/middleware.ts` | `updateSession()` yang menyegarkan token dan mengalihkan tamu |
| `middleware.ts` | Memanggil `updateSession()` untuk rute terproteksi |
| `hooks/use-auth.ts` | Mengembalikan `{ user, profile, loading, signIn, signUp, signOut }` dan memantau `onAuthStateChange` |

Variabel lingkungan (`.env.local`):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon / publishable key>
```

Hanya dua nilai itu yang boleh dipakai di aplikasi. **Service role key tidak boleh dipasang di kode, di `.env` yang ikut ter-commit, atau di Vercel sebagai variabel `NEXT_PUBLIC_*`**, karena kunci itu melewati RLS.

### 6.6 Proteksi halaman

`middleware.ts` memeriksa sesi pada rute `/checkout`, `/pembayaran/*`, `/pesanan/*`, dan `/akun/*`. Tamu dialihkan ke `/masuk?next=<rute>`; pengguna yang sudah login dan membuka `/masuk` atau `/daftar` dialihkan ke `/akun`. Pemeriksaan memakai `supabase.auth.getUser()` (bukan `getSession()`) karena memverifikasi token ke server.

### 6.7 Keranjang dan wishlist per akun

- **Tamu:** tetap memakai Zustand + localStorage (`karsa-cart`, `karsa-wishlist`).
- **Login:** store memuat data dari `cart_items` dan `wishlist_items`, lalu setiap perubahan ditulis ke database (optimistic update, lalu sinkron).
- **Saat login (wajib):** server action `mergeGuestCart(items)` melakukan `upsert` ke `cart_items` (jumlah yang sama dijumlahkan, dibatasi stok), lalu localStorage tamu dikosongkan.
- **Saat keluar:** store dikosongkan dari memori; data tetap aman di database.

### 6.8 Pembuatan pesanan

Server action `createOrder(input)`:

1. Ambil pengguna dari sesi; tolak bila tidak login.
2. Validasi input dengan zod.
3. **Hitung ulang** subtotal, ongkir, voucher, dan total di server memakai `lib/pricing.ts` dan `data/products.ts`. Total dari klien tidak dipercaya.
4. Masukkan baris ke `orders` dan `order_items` dengan `user_id` dari sesi.
5. Kosongkan `cart_items` pengguna, lalu kembalikan ID pesanan untuk diarahkan ke `/pembayaran/[orderId]`.

## 7. Daftar Perubahan pada Kode yang Ada

| File | Perubahan |
| --- | --- |
| `package.json` | Tambah `@supabase/supabase-js`, `@supabase/ssr`, `zod` |
| `.env.local`, `.env.example` | Variabel Supabase; `.env.local` masuk `.gitignore` |
| `lib/constants.ts` | Hapus akun demo tetap (`name: 'Artika Wibowo'`); akun demo dibuat lewat Supabase |
| `lib/types.ts` | Tambah `Profile` dan `Address`; `Order` memakai `userId` dan `customer` snapshot |
| `middleware.ts` (baru) | Proteksi rute dan penyegaran sesi |
| `app/layout.tsx` | Tambah `AuthProvider` di dalam `ToastProvider` |
| `components/header.tsx` | Tamu melihat tautan **Masuk**; login melihat avatar inisial dengan menu (Akun Saya, Pesanan, Wishlist, Keluar); hapus `title="Akun demo: Artika Wibowo"` |
| `components/cart-view.tsx` | **Lanjut ke Checkout** mengarah ke `/masuk?next=/checkout` bila belum login |
| `components/product-detail.tsx` | **Beli Sekarang** mengikuti aturan yang sama; tambah ke keranjang dan wishlist tetap bebas untuk tamu |
| `components/checkout-view.tsx` | Kontak dari `profile`, alamat dari tabel `addresses` dengan pemilih alamat; tombol bayar memanggil `createOrder` |
| `components/payment-view.tsx` | Baca pesanan dari Supabase; tombol cek status memanggil `rpc('check_payment')` |
| `components/success-view.tsx` | Sapaan memakai nama depan dari `order.customer`, bukan nama tetap |
| `components/orders-view.tsx` | Ambil pesanan milik pengguna (RLS memastikan hanya miliknya) |
| `components/wishlist-view.tsx`, `store/wishlist.ts` | Sinkron ke `wishlist_items` saat login |
| `store/cart.ts` | Mode tamu (localStorage) dan mode akun (database), plus `mergeGuestCart` |
| `store/orders.ts` | Dihapus atau dikecilkan menjadi cache; sumber data pindah ke Supabase |
| `components/footer.tsx` | Tautan Masuk, Daftar, dan Akun |
| `README.md` | Cara menyiapkan Supabase, variabel lingkungan, akun demo, dan deploy |

## 8. Komponen Baru

- `components/auth-form.tsx`: layout dua kolom (foto atau kutipan merek + form) untuk `/masuk` dan `/daftar`.
- `components/password-input.tsx`: input dengan tombol lihat/sembunyikan.
- `components/user-menu.tsx`: dropdown akun di header, dianimasikan dengan Motion.
- `components/address-form.tsx`, `address-card.tsx`, `address-picker.tsx`: CRUD alamat dan pemilih di checkout.
- `lib/validation.ts`: skema zod untuk daftar, masuk, profil, alamat, dan pesanan.
- `app/masuk`, `app/daftar`, `app/akun/...`, `app/auth/callback`: halaman dan route handler baru.

## 9. Aturan Validasi dan Keamanan

| Kolom | Aturan |
| --- | --- |
| Email | Format valid, unik (ditegakkan Supabase) |
| Kata sandi | Minimal 8 karakter, memuat huruf dan angka |
| Nomor WhatsApp | Awalan +62 atau 08, 9–13 digit |
| Nama | 2–60 karakter |
| Alamat | Semua kolom wajib kecuali catatan kurir; kode pos 5 digit |

- Pesan error berbahasa Indonesia. Gagal login selalu menampilkan "Email atau kata sandi salah".
- Validasi dijalankan di klien untuk kenyamanan dan di server action sebagai penentu.
- Parameter `?next=` hanya menerima jalur internal (diawali `/`, bukan `//` atau `http`) untuk mencegah open redirect.
- Semua tabel memakai RLS; jangan pernah mematikannya untuk "mempermudah" pengembangan.
- Jangan memakai kata sandi nyata pada akun demo. Kata sandi demo dibagikan di README.
- Supabase membatasi laju permintaan auth; atur batas email di Authentication → Rate Limits bila perlu.

## 10. Menyiapkan Supabase dan Deploy di Vercel

**Supabase**

1. Buat project di supabase.com, pilih region terdekat (Singapore), catat kata sandi database.
2. Buka SQL Editor, jalankan skema (6.1), trigger (6.2), RLS (6.3), dan fungsi (6.4).
3. Authentication → Providers → Email: **matikan Confirm email** — verifikasi email tidak diperlukan untuk prototipe ini, sehingga daftar langsung masuk. (Fitur lupa sandi tetap memakai email dan tidak terpengaruh.)
4. Settings → API: salin Project URL dan anon key ke `.env.local`.
5. Buat akun demo lewat halaman daftar (atau Authentication → Users → Add user).

**Vercel**

1. Push proyek ke GitHub (pastikan `.env.local` tidak ikut ter-commit), lalu import repo di Vercel.
2. Isi dua environment variable (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) di Project Settings → Environment Variables.
3. Deploy. Setelah dapat domain `.vercel.app`, buka Supabase → Authentication → URL Configuration, lalu isi **Site URL** dengan domain itu dan tambahkan `https://<domain>/auth/callback` serta `http://localhost:3000/auth/callback` ke **Redirect URLs**.
4. Uji daftar, masuk, dan checkout di versi deploy.

Project Supabase gratis dapat dijeda bila lama tidak dipakai; buka dashboard sekali sebelum presentasi.

## 11. Kondisi Khusus

- Token kedaluwarsa: middleware menyegarkan otomatis; bila gagal, pengguna dialihkan ke `/masuk` dengan pesan "Sesi berakhir".
- Membuka pesanan milik akun lain lewat URL: RLS mengembalikan kosong, tampilkan "Pesanan tidak ditemukan".
- Dua tab: `onAuthStateChange` menyinkronkan keluar dan masuk antar tab.
- Email sudah terdaftar: tampilkan pesan dan tawarkan tautan ke halaman masuk.
- Gagal terhubung ke Supabase: tampilkan pesan ramah dan jangan menghapus keranjang lokal.
- Pesanan gagal dibuat setelah total dihitung ulang berbeda: tampilkan rincian baru dan minta konfirmasi.

## 12. Skenario Pengujian

| Skenario | Hasil yang diharapkan |
| --- | --- |
| Daftar dengan email baru | Akun dan baris `profiles` terbuat, otomatis login tanpa verifikasi email |
| Daftar dengan email yang sudah ada | Pesan "Email sudah terdaftar" |
| Login salah kata sandi | Pesan umum tanpa membocorkan email |
| Tombol "Masuk sebagai akun demo" | Langsung masuk sebagai akun demo tanpa membuka email |
| Form `/masuk` | Tidak ada opsi login Google |
| Tamu menekan Lanjut ke Checkout atau Beli Sekarang | Wajib login: ke `/masuk?next=`, lalu kembali ke tujuan dengan keranjang utuh |
| Tamu punya 2 item lalu login | Item tergabung ke `cart_items` akun |
| Refresh saat login | Tetap login tanpa berkedip |
| Dua akun berbeda | Keranjang, wishlist, dan pesanan tidak tercampur |
| Akun B membuka URL pesanan akun A | "Pesanan tidak ditemukan" |
| Mengubah total pesanan dari klien | Server tetap memakai hasil hitung ulang |
| Mencoba `update orders set status='dibayar'` dari klien | Ditolak RLS |
| Cek status pembayaran dua kali | Klik pertama belum, klik kedua lunas |
| Buka `/pesanan` tanpa login | Dialihkan ke `/masuk` |
| Versi deploy Vercel | Login dan callback berfungsi di domain `.vercel.app` |
| Layar 375 px | Form dan menu akun tetap terbaca |

## 13. Urutan Pengerjaan

| Tahap | Pekerjaan | Perkiraan |
| --- | --- | --- |
| 1 | Project Supabase, skema SQL, RLS, trigger, fungsi pembayaran | 0,5 hari |
| 2 | Instal paket, klien Supabase, `middleware.ts`, `use-auth`, validasi zod | 0,5 hari |
| 3 | Halaman `/masuk`, `/daftar`, `/auth/callback`, header dan `UserMenu` | 1 hari |
| 4 | Alamat (`/akun/alamat`), halaman `/akun`, pemilih alamat di checkout | 1 hari |
| 5 | Keranjang dan wishlist ke database, gabung keranjang tamu (P0) | 1 hari |
| 6 | `createOrder`, pembayaran via RPC, pesanan per akun | 1 hari |
| 7 | Deploy Vercel, konfigurasi URL Supabase, pengujian, README | 0,5 hari |

Total sekitar 5–6 hari kerja.

## 14. Keputusan Final (menggantikan pertanyaan terbuka)

| # | Keputusan | Konsekuensi |
| --- | --- | --- |
| 1 | Verifikasi email **tidak diperlukan**; Confirm email dimatikan di Supabase | Daftar langsung masuk; tidak perlu buka email saat presentasi. Fitur lupa sandi tetap memakai email |
| 2 | Checkout **wajib login** | Tamu tetap bisa jelajah & isi keranjang; tombol checkout mengarah ke `/masuk?next=`. Gabung keranjang tamu naik ke P0 |
| 3 | Login Google **tidak jadi** | Hanya email + kata sandi; tidak perlu OAuth Google Cloud |
| 4 | Data produk **tetap di `data/products.ts`** | 15 produk statis, tidak ada admin; struktur varian/galeri sudah dipakai katalog dan pricing. Evaluasi ulang bila ada CMS |
| 5 | Diagram ERD **tidak dibuat** | Skema SQL di §6.1 sudah cukup sebagai referensi |
