-- Hak akses tabel untuk service_role (hanya dipakai di server: webhook & sinkronisasi).
-- service_role melewati RLS, tetapi tetap memerlukan GRANT tabel agar bisa membaca
-- pesanan dan memanggil RPC pembayaran.

grant usage on schema public to service_role;

grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Tabel/sequence baru otomatis mendapat hak yang sama.
alter default privileges in schema public
  grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public
  grant usage, select on sequences to service_role;
