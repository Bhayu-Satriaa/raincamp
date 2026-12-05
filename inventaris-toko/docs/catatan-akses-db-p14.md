# Dokumentasi & Bukti Portofolio Pertemuan 14: Menerapkan Akses Basis Data

- **Unit Kompetensi SKKNI:** `J.620100.021.02` — Menerapkan Akses Basis Data
- **Framework & Driver:** Next.js `16.4.6` (App Router + Cache Components) & `mysql2` (`^3.26.1`, `mysql2/promise`)
- **Server Database Uji:** MySQL `8.0.30` (Laragon Windows x64)
- **Database Aplikasi & Pengujian:** `inventaris_toko` & `inventaris_toko_test` (pengguna khusus `'toko_app'@'localhost'`)

---

## 1. Arsitektur Akses Basis Data & Connection Pool (`lib/db.js`)

Sejak Pertemuan 10, seluruh pembacaan dan penulisan data server melewati satu pintu repositori: `lib/repo-barang.js`. Pada Pertemuan 14, hanya lapisan itu yang diganti dari berkas JSON ke MySQL tanpa perlu mengubah komponen tampilan (`KatalogBarang`, `TabelData`, `LabelStok`, `FormBarangAdmin`, maupun `Kasir`).

### Alur Permintaan Server (`GET /barang/7`)

1. **Browser** meminta `GET /barang/7` (browser tidak pernah berkomunikasi langsung dengan MySQL).
2. **Server Component (`app/barang/[id]/page.js`)** mengekstrak `await params` (`id = "7"`) lalu memanggil `ambilBarangTercacheById("7")`.
3. **Cache Next.js (`"use cache"`, tag `"barang"`)**: bila entri `"7"` masih segar, query database dilewati.
4. **Repositori (`lib/repo-barang.js`)**: memvalidasi `idSah("7") -> 7` lalu memanggil `pool.execute("SELECT ... WHERE b.id = ?", [7])`.
5. **Connection Pool (`lib/db.js`)**: meminjamkan satu koneksi menganggur ke MySQL, menerima 1 baris hasil `INNER JOIN kategori`, mengembalikan koneksi ke pool, lalu menyimpan HTML/data ke cache.

### Konfigurasi Kunci `lib/db.js`

| Pengaturan / Pola            | Nilai / Implementasi        | Tujuan Teknis & Keamanan                                                                                |
| :--------------------------- | :-------------------------- | :------------------------------------------------------------------------------------------------------ |
| `import "server-only"`       | Baris pertama `lib/db.js`   | Menggagalkan `next build` bila modul database tidak sengaja diimpor oleh Client Component.              |
| Pengguna `toko_app`          | `.env.local` (`DB_USER`)    | Prinsip _least privilege_: hanya berhak mengakses `inventaris_toko.*` dan `inventaris_toko_test.*`.     |
| `connectionLimit`            | `10`                        | Membatasi paling banyak 10 koneksi terbuka bersamaan agar tidak membebani `max_connections` MySQL.      |
| `waitForConnections`         | `true`                      | Permintaan ke-11 mengantre menunggu koneksi bebas, bukan langsung gagal.                                |
| `decimalNumbers`             | `true`                      | Mengonversi kolom `DECIMAL(12,2)` menjadi `number` JS (bawaan `mysql2` mengembalikan string).           |
| `dateStrings`                | `true`                      | Mengembalikan `DATE`/`DATETIME` sebagai teks apa adanya tanpa pergeseran zona waktu objek `Date`.       |
| Singleton `globalThis` (dev) | `globalThis.poolInventaris` | Mencegah pembuatan pool baru berulang saat _hot-reload_ `next dev` (`ERROR 1040 Too many connections`). |

---

## 2. Query Berparameter & Daftar Periksa Keamanan Query (Evaluasi C3)

Seluruh masukan dari pengguna (parameter URL, query string, FormData, maupun JSON body) dikirim terpisah melalui _prepared statement_ `pool.execute(sql, [nilai])`.

### Perbandingan Query Rawan vs Berparameter (`?`)

| Masukan `kode`                                      | Query Rawan (`WHERE kode = '${kode}'`)   | Query Berparameter (`WHERE b.kode = ?`, `[kode]`) |
| :-------------------------------------------------- | :--------------------------------------- | :------------------------------------------------ |
| `ATK-001`                                           | `1` baris (`Buku Tulis 58 Lembar`)       | `1` baris (`Buku Tulis 58 Lembar`)                |
| `' OR '1'='1`                                       | **Bocor 12 baris** (syarat selalu benar) | `0` baris / `null` (dicari hurufiah)              |
| `x' UNION SELECT id, kode, nama FROM pelanggan -- ` | **Bocor 8 baris tabel `pelanggan`**      | `0` baris / `null`                                |
| `Sabun'); DROP TABLE barang; --` (pada `INSERT`)    | `ER_PARSE_ERROR 1064` / merusak query    | Tersimpan utuh sebagai nama barang biasa          |

### Hasil Audit Keamanan Query (C3)

- [x] **Tidak ada interpolasi masukan pengguna di dalam SQL:** Pencarian `\$\{` di `lib/repo-barang.js` hanya memuat konstanta kode milik programmer (`${KOLOM}` dan `${SUMBER}`), dengan satu tambahan pembentukan nilai parameter `const pola = \`%${k}%\`` di luar teks SQL.
- [x] **Semua `pool.execute` memakai `?` dan array nilai.**
- [x] **`lib/db.js` diawali `import "server-only"`** dan tidak ada variabel `NEXT_PUBLIC_DB_*`.
- [x] **`.env.local` dan `.env.test.local` diabaikan Git** (`.gitignore` memuat `.env*` kecuali `!.env.example` yang hanya berisi placeholder).
- [x] **Aplikasi memakai pengguna khusus `toko_app`**, bukan `root`.
- [x] **ID dari URL diperiksa dengan `idSah(id)`** sebelum menyentuh database (`"abc"` dan `"1 OR 1=1"` langsung menghasilkan `null`/`false`).
- [x] **Pesan galat database tidak dikirim mentah ke peramban.**

---

## 3. Implementasi Tantangan Kategori Siap

1. **Penyaringan di SQL (`saringBarang` pada `GET /api/barang?kata=...&kategori=...`):**
   Menggantikan `.filter()` di JavaScript menjadi query SQL berparameter dimana karakter wildcard `%` ditempelkan pada elemen array parameter (`pola = \`%${k}%\``), bukan di dalam string SQL:
   ```sql
   SELECT b.id, b.kode, b.nama, k.nama AS kategori, b.harga, b.stok, b.satuan
   FROM barang b INNER JOIN kategori k ON k.id = b.kategori_id
   WHERE (? = '' OR b.nama LIKE ? OR b.kode LIKE ?)
     AND (? = '' OR k.nama = ?)
   ORDER BY b.id
   ```
2. **Pencarian Berdasarkan Kode (`ambilBarangByKode(kode)`):**
   Mengeksekusi `SELECT ${KOLOM} FROM ${SUMBER} WHERE b.kode = ?` dan diuji terhadap kode valid (`ATK-001`), kode kosong, serta injeksi `' OR '1'='1` (`null`).

---

## 4. Isolasi Database Pengujian (`inventaris_toko_test`)

- `vitest.setup.js` memanggil `nextEnv.loadEnvConfig(process.cwd())`; karena Vitest berjalan dengan `NODE_ENV=test`, Next.js memuat `.env.test.local` (`DB_NAME=inventaris_toko_test`) sehingga data latihan di `inventaris_toko` tidak pernah tersentuh.
- `vitest.config.mjs` memetakan alias `"server-only"` ke `node_modules/server-only/empty.js` dan mengatur `fileParallelism: false` agar `repo-barang.test.js` dan `api-barang.test.js` tidak mereset database test secara bersamaan.
- **Ringkasan Eksekusi Vitest (`npm run test:run`):**
  - **14 berkas uji lolos (`196` test lulus 100%)**, termasuk `__tests__/repo-barang.test.js` (13 test) dan `__tests__/api-barang.test.js` (20 test termasuk penolakan _foreign key_ `ER_ROW_IS_REFERENCED_2` / `errno: 1451` saat menghapus barang yang pernah terjual).
  - Pemeriksaan pasca-uji pada `inventaris_toko.barang` tetap utuh **12 baris**.

---

## 5. Referensi Debugging Koneksi & Query (Evaluasi C2 & C4)

| Gejala / Pesan Galat di Terminal Server                                        | Penyebab Akar Masalah                                          | Perbaikan                                                                          |
| :----------------------------------------------------------------------------- | :------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `connect ECONNREFUSED 127.0.0.1:3306`                                          | Layanan MySQL belum menyala atau `DB_PORT` keliru              | Nyalakan MySQL di Laragon dan periksa `DB_PORT` di `.env.local`                    |
| `Access denied for user 'toko_app'@'localhost' (using password: YES)` (`1045`) | Kata sandi salah atau karakter `#` di `.env.local` tanpa kutip | Apit `DB_PASSWORD="Rahasia#Toko2026"` dengan tanda kutip ganda, restart `next dev` |
| `Access denied ... to database '...'` (`1044`)                                 | `DB_NAME` salah ketik atau belum diberi `GRANT`                | Cocokkan `DB_NAME` dan `GRANT ALL ON inventaris_toko.*`                            |
| `Table 'inventaris_toko.barangs' doesn't exist` (`1146`)                       | Salah ketik nama tabel pada `SUMBER` / query                   | Cocokkan nama tabel dengan `SHOW TABLES`                                           |
| `You have an error in your SQL syntax ...` (`1064`)                            | Kesalahan penulisan sintaks SQL                                | Uji query di MySQL CLI / HeidiSQL sebelum disalin ke kode                          |
| `Bind parameters must not contain undefined`                                   | Properti objek pada array parameter salah ketik (`undefined`)  | Periksa ejaan properti (mis. `data.kategori`); kirim `null` bila `NULL`            |
| `Incorrect arguments to COM_STMT_EXECUTE` (`1210`)                             | Jumlah tanda `?` tidak sama dengan panjang array parameter     | Samakan jumlah `?` dengan jumlah elemen array                                      |
| `harga` berupa teks `"5000.00"`                                                | Pool dibuat tanpa `decimalNumbers: true`                       | Aktifkan `decimalNumbers: true` pada `mysql.createPool`                            |
| `ERROR 1040: Too many connections`                                             | Pool dibuat berulang tanpa `globalThis` atau di dalam fungsi   | Simpan satu instance pool di `globalThis.poolInventaris` saat dev                  |
| `Cannot delete or update a parent row` (`ER_ROW_IS_REFERENCED_2`, `1451`)      | Menghapus barang yang sudah tercatat di `detail_transaksi`     | Constraint `ON DELETE RESTRICT` bekerja benar; pesan ramah di P15                  |

---

## 6. Kunci Kuis C5 & Jawaban 12 Soal Latihan Konsep

### Kunci Kuis C5 (10 Soal)

1. **B** (Koneksi dipakai ulang dan jumlahnya dibatasi)
2. **A** (`.env.local`, tanpa awalan `NEXT_PUBLIC_`)
3. **C** (`pool.execute("... WHERE kode = ?", [kode])`)
4. **B** (Semua barang / 12 baris)
5. **D** (`[baris, kolom]` untuk `SELECT`; `[hasil]` dengan `insertId`/`affectedRows` untuk `INSERT`/`UPDATE`/`DELETE`)
6. **A** (`string "5000.00"`)
7. **C** (Build gagal bila berkas itu diimpor Client Component)
8. **D** (`next dev` memuat ulang modul; tanpa itu pool baru terus dibuat sampai _Too many connections_)
9. **A** (Halaman memakai `"use cache"` yang belum direvalidasi)
10. **C** (Data latihan di `inventaris_toko` tidak rusak saat test membuat ulang database)

### Ringkasan Jawaban 12 Soal Latihan Materi

1. **Alasan memakai connection pool:** Pembukaan koneksi baru membutuhkan jabat tangan jaringan, autentikasi, dan alokasi memori yang mahal; pool memakai ulang koneksi dan membatasi jumlahnya.
2. **`waitForConnections: true` & `connectionLimit: 10`:** Membuka maksimal 10 koneksi paralel; permintaan ke-11 menunggu giliran alih-alih langsung gagal.
3. **`globalThis` saat development:** Mencegah kebocoran pool baru setiap kali berkas dimuat ulang oleh _hot-reload_ `next dev` (`ERROR 1040`).
4. **Bahaya `WHERE kode = '${kode}'`:** Input `' OR '1'='1` mengubah logika query menjadi selalu benar (membocorkan seluruh baris), dan `UNION SELECT` dapat membocorkan tabel lain.
5. **Fungsi aman `ambilBarangByKode(kode)`:** Diimplementasikan di `lib/repo-barang.js` menggunakan `pool.execute(\`SELECT \${KOLOM} FROM \${SUMBER} WHERE b.kode = ?\`, [kode])`.
6. **Tanpa `decimalNumbers: true` pada `barang.harga + 1` (Buku Tulis):** Menghasilkan penggabungan string `"5000.001"` karena `"5000.00" + 1`.
7. **Perbedaan `insertId` vs `affectedRows`:** `insertId` berisi ID `AUTO_INCREMENT` baris baru hasil `INSERT` (setara `LAST_INSERT_ID()`); `affectedRows` berisi banyaknya baris yang berubah pada `INSERT`/`UPDATE`/`DELETE` (setara `ROW_COUNT()`).
8. **`import "server-only"` di `lib/db.js`:** Menjamin modul koneksi dan kredensial database tidak pernah ikut terbundel ke kode peramban (Client Component).
9. **Tidak memakai `root`:** Menerapkan _least privilege_ sehingga bila kredensial aplikasi bocor, dampaknya terbatas pada `inventaris_toko` dan `inventaris_toko_test`.
10. **Dua penyebab `npm run build` gagal `Access denied`:** Layanan MySQL sedang mati/salah profil, atau `.env.local` diubah (mis. nilai kata sandi mengandung `#` tanpa tanda kutip) karena `next build` mem-prerender `/` dan `/barang` dari database.
11. **Stok diubah di phpMyAdmin tetapi `/barang/7` belum berubah:** Halaman membaca `ambilBarangTercacheById` (`"use cache"`) yang hanya disegarkan saat aplikasi memanggil `updateTag`/`revalidateTag` atau masa `cacheLife` habis.
12. **Alasan test memakai `inventaris_toko_test`:** Setiap test memanggil `resetDatabase()` (`DROP DATABASE IF EXISTS ...`); pemisahan database menjaga data latihan utama di `inventaris_toko` tetap aman.
