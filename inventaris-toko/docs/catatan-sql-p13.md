# Dokumentasi & Bukti Portofolio Pertemuan 13: SQL Lanjutan

- **Unit Kompetensi SKKNI:** `J.620100.020.02` — Menggunakan SQL
- **Server Database Uji:** MySQL `8.0.30` (Laragon Windows x64)
- **Database:** `inventaris_toko` (`CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)

---

## 1. Pemetaan 20 Query Laporan (`database/laporan.sql`) ke Halaman P15–P16 (Evaluasi C3)

Seluruh 20 query (`L01`–`L20`) pada `database/laporan.sql` berjalan tanpa galat dan menghasilkan keluaran identik dengan acuan modul:

| Kode    | Kebutuhan Bisnis / Laporan                                | Teknik SQL Utama                                        | Halaman Pemakai                   |
| :------ | :-------------------------------------------------------- | :------------------------------------------------------ | :-------------------------------- |
| **L01** | Barang hampir habis (`stok` 1–9)                          | `BETWEEN 1 AND 9`, `ORDER BY`                           | Dasbor Admin (P16)                |
| **L02** | Pencarian nama barang mengandung `"sabun"`                | `LIKE '%sabun%'` (_case-insensitive_)                   | Katalog & `/admin/barang` (P15)   |
| **L03** | Barang Rp 3.000–8.000 kategori Makanan/Minuman            | `BETWEEN` + `IN (2, 3)`                                 | Filter Katalog & Admin (P15)      |
| **L04** | Halaman ke-2 daftar barang (5 baris/halaman)              | `LIMIT 5 OFFSET 5`                                      | Paginasi Server (P15)             |
| **L05** | Ringkasan persediaan gudang                               | `COUNT`, `SUM`, `MIN`, `MAX`, `AVG`                     | Kartu Metrik Dasbor Admin (P16)   |
| **L06** | Stok & nilai persediaan per kategori (termasuk kosong)    | `LEFT JOIN`, `COUNT(b.id)`, `COALESCE`                  | Halaman Laporan (P16)             |
| **L07** | Kategori dengan > 2 barang stok di bawah 50               | `WHERE` $\rightarrow$ `GROUP BY` $\rightarrow$ `HAVING` | Analisis Stok Admin (P16)         |
| **L08** | Penjualan harian (jumlah nota, omzet, rata-rata)          | `DATE(waktu)`, `GROUP BY`                               | Grafik Penjualan Laporan (P16)    |
| **L09** | Penjualan per bulan & metode bayar                        | `DATE_FORMAT('%Y-%m')`, `ENUM` sort                     | Laporan Bulanan (P16)             |
| **L10** | Daftar barang beserta nama kategori                       | `INNER JOIN`                                            | Tabel `/admin/barang` (P15)       |
| **L11** | Kategori yang belum memiliki barang (`Bumbu Dapur`)       | _Anti-join_ (`LEFT JOIN` + `WHERE b.id IS NULL`)        | Pemeriksaan Master Kategori (P15) |
| **L12** | Struk lengkap `TRX-20261103-001`                          | Gabungan 4 tabel (`LEFT JOIN` + 2 `INNER JOIN`)         | Detail Transaksi (P16)            |
| **L13** | 5 riwayat transaksi terbaru (`Umum` jika tanpa pelanggan) | `LEFT JOIN`, `COALESCE`, `LIMIT 5`                      | Halaman Riwayat Transaksi (P16)   |
| **L14** | 5 barang terlaris berdasarkan unit terjual                | `INNER JOIN`, `SUM`, `LIMIT 5`                          | Halaman Laporan (P16)             |
| **L15** | Pendapatan kotor per kategori                             | `INNER JOIN` 3 tabel, `SUM(d.subtotal)`                 | Halaman Laporan (P16)             |
| **L16** | Pelanggan dengan total belanja $\ge$ Rp 100.000           | `INNER JOIN`, `GROUP BY`, `HAVING`                      | Laporan Pelanggan (P16)           |
| **L17** | Barang dengan harga di atas rata-rata (`> 6625.00`)       | Subquery skalar `(SELECT AVG(harga) ...)`               | Analisis Harga Admin (P16)        |
| **L18** | Barang tidak terjual sejak `2026-11-08` (`Roti Cokelat`)  | `NOT EXISTS` berkorelasi                                | Rekomendasi Promosi Dasbor (P16)  |
| **L19** | Pelanggan yang belum pernah bertransaksi (3 orang)        | `NOT IN (... WHERE pelanggan_id IS NOT NULL)`           | Daftar Pelanggan Pasif (P16)      |
| **L20** | Rekor nilai transaksi terbesar tiap metode bayar          | Subquery berkorelasi `MAX(t2.total)`                    | Ringkasan Rekor Pembayaran (P16)  |

**Jawaban Ringkas Pemetaan C3:**

- Tabel `/admin/barang` (kategori, cari, halaman): `L10` / `v_barang_lengkap` + `L02` + `L04`
- Dasbor kartu "barang hampir habis": `L01`
- Laporan grafik penjualan per hari: `L08` / `v_penjualan_harian`
- Riwayat 5 transaksi terbaru: `L13`
- Detail struk: `L12`
- Kasir simpan penjualan: `transaksi-penjualan.sql` (Skenario 1 & 4)

---

## 2. `VIEW` dan `INDEX` (`database/objek.sql`)

Objek database yang dibuat setelah `inventaris.sql`:

- **`v_barang_lengkap`**: Menyimpan `INNER JOIN` `barang` dan `kategori` beserta kolom hitungan `nilai_persediaan` untuk halaman admin P15.
- **`v_penjualan_harian`**: Menyimpan agregasi penjualan per `DATE(waktu)` untuk halaman laporan P16.
- **`idx_barang_nama`** (`barang.nama`) & **`idx_transaksi_waktu`** (`transaksi.waktu`).

Perbandingan 3 rencana eksekusi `EXPLAIN` pada tabel `barang` (12 baris):

| Query Uji                   | `type`  | `key`             | `rows` | Penjelasan                                                      |
| :-------------------------- | :------ | :---------------- | :----: | :-------------------------------------------------------------- |
| `WHERE kode = 'KBR-002'`    | `const` | `uk_barang_kode`  |  `1`   | Pencarian eksak pada kolom `UNIQUE` langsung menemukan 1 baris. |
| `WHERE nama LIKE 'Sabun%'`  | `range` | `idx_barang_nama` |  `2`   | Awalan tetap (_prefix_) dapat menelusuri pohon B-Tree index.    |
| `WHERE nama LIKE '%sabun%'` | `ALL`   | `NULL`            |  `12`  | Wildcard di depan memaksa _full table scan_ atas seluruh baris. |

---

## 3. Pengujian Transaksi Database (`database/transaksi-penjualan.sql`)

Empat skenario transaksi kasir diuji pada MySQL 8.0.30:

1. **Skenario 1 (`COMMIT` Berhasil):** Penjualan `TRX-20261118-001` (Maya Sari: 2 Teh Botol + 3 Kopi Sachet) menyimpan kepala nota, 2 baris rincian, dan mengurangi stok (`Teh Botol: 5 -> 3`, `Kopi Sachet: 90 -> 87`) secara atomik.
2. **Skenario 2 (`ROLLBACK` karena Constraint):** Pembelian 10 Pasta Gigi (stok hanya `3`) memicu `ERROR 3819 (HY000): Check constraint 'ck_barang_stok' is violated`. Setelah `ROLLBACK`, nota `TRX-20261118-002` batal tersimpan dan stok Pasta Gigi tetap `3`.
3. **Skenario 3 (Bahaya Tanpa Transaksi / Autocommit):** Tanpa `START TRANSACTION`, kegagalan `UPDATE` stok (`ERROR 3819`) **tidak** membatalkan `INSERT` sebelumnya sehingga tercipta **struk yatim** `TRX-20261118-003` tanpa pengurangan stok.
4. **Skenario 4 (Pola Penjaga Aplikasi `WHERE stok >= jumlah` + `ROW_COUNT()`):**
   ```text
   UPDATE barang SET stok = stok - 10 WHERE id = 11 AND stok >= 10;
   SELECT ROW_COUNT() AS baris_berubah;  --> 0 (aplikasi langsung memanggil ROLLBACK tanpa menunggu galat SQL)
   ```

---

## 4. Evaluasi Debugging (`D01`–`D10`) & Soal Gaya Asesmen (`S1`–`S6`)

### Ringkasan 10 Kasus Debugging (`database/debug-query.sql` — Evaluasi C2)

| Kode    | Gejala pada MySQL 8.0                          | Penyebab Akar Masalah                                             | Perbaikan                                                    |
| :------ | :--------------------------------------------- | :---------------------------------------------------------------- | :----------------------------------------------------------- |
| **D01** | `ERROR 1055` (`only_full_group_by`)            | Kolom `nama` di `SELECT` tidak ikut `GROUP BY`                    | Hapus `nama` atau sertakan di `GROUP BY`                     |
| **D02** | `ERROR 1111` (_Invalid use of group function_) | Fungsi agregat `SUM(stok)` ditaruh di `WHERE`                     | Pindahkan syarat agregat ke `HAVING`                         |
| **D03** | _Empty set_ (tanpa pesan galat)                | `NOT IN` bertemu nilai `NULL` pada `transaksi.pelanggan_id`       | Gunakan `NOT EXISTS` atau saring `IS NOT NULL`               |
| **D04** | Kategori kosong (`Bumbu Dapur`) hilang         | Syarat `WHERE b.stok > 0` membuang baris `NULL` hasil `LEFT JOIN` | Pindahkan syarat ke `ON (... AND b.stok > 0)`                |
| **D05** | `ERROR 1052` (_Column 'id' is ambiguous_)      | Kolom `id` dan `nama` ada di kedua tabel tanpa alias              | Beri alias tabel (`b.id`, `b.nama`, `k.nama AS kategori`)    |
| **D06** | `Bumbu Dapur` terhitung `1` barang             | `COUNT(*)` menghitung baris hasil `LEFT JOIN` walau kanan `NULL`  | Gunakan `COUNT(b.id)`                                        |
| **D07** | _Empty set_                                    | `LIKE 'sabun'` tanpa wildcard `%` sama dengan pencocokan eksak    | Gunakan `LIKE '%sabun%'`                                     |
| **D08** | Barang Makanan stok 200 ikut tampil            | Operator `AND` dieksekusi lebih dulu daripada `OR`                | Bungkus dengan kurung `(kategori_id = 2 OR kategori_id = 3)` |
| **D09** | _Empty set_                                    | `waktu = '2026-11-02'` hanya cocok pada pukul `00:00:00`          | Gunakan rentang `>= '2026-11-02' AND < '2026-11-03'`         |
| **D10** | `penjualan_umum` bernilai `NULL`               | Perbandingan `= NULL` selalu bernilai `UNKNOWN`                   | Gunakan `WHERE pelanggan_id IS NULL`                         |

### Keluaran Soal Gaya Asesmen (`database/soal-asesmen.sql` — Evaluasi C4)

- **S1 (Kategori yang punya barang habis):** `Alat Tulis (1)`, `Makanan (1)`.
- **S2 (Top 3 rata-rata belanja pelanggan):** `Siti Rahmawati (116400.00)`, `Rina Wulandari (103500.00)`, `Budi Santoso (95850.00)`.
- **S3 (Transaksi > 2 jenis barang):** 6 nota (`TRX-20261103-001`, `04-001`, `06-001`, `09-001`, `12-001`, `14-001`).
- **S4 (`VIEW v_stok_menipis` `stok < 10`):** 5 barang (`ATK-002: 0`, `MKN-002: 0`, `KBR-002: 3`, `MNM-002: 5`, `MKN-003: 8`).
- **S5 (Total diskon per metode bayar):** `tunai (6 transaksi, 49475.00)`, `qris (4 transaksi, 25950.00)`.
- **S6 (Transaksi Dewi Lestari `TRX-20261118-010`):** `spidol_berubah = 1`, `buku_berubah = 1`, stok akhir `Buku Tulis = 118` & `Spidol Hitam = 14`.

---

## 5. Tantangan Kategori Siap (`database/tantangan-p13.sql`)

### L21 — Penjualan Mingguan per Pelanggan (`YEARWEEK(waktu, 1)`)

```text
+--------+----------------+-----------+-----------------+
| minggu | pelanggan      | transaksi | total_penjualan |
+--------+----------------+-----------+-----------------+
| 202645 | Siti Rahmawati |         2 |       232800.00 |
| 202645 | Budi Santoso   |         1 |        99900.00 |
| 202645 | Dewi Lestari   |         1 |        71725.00 |
| 202645 | Umum           |         2 |        48000.00 |
| 202646 | Rina Wulandari |         1 |       103500.00 |
| 202646 | Budi Santoso   |         1 |        91800.00 |
| 202646 | Ahmad Fauzi    |         1 |        88350.00 |
| 202646 | Umum           |         1 |         8000.00 |
+--------+----------------+-----------+-----------------+
```

### L22 — Persentase Kontribusi Kategori terhadap Pendapatan Kotor

```text
+-------------+------------------+-------------------+
| kategori    | pendapatan_kotor | persen_kontribusi |
+-------------+------------------+-------------------+
| Makanan     |        257500.00 |             31.42 |
| Kebersihan  |        195000.00 |             23.79 |
| Minuman     |        192000.00 |             23.43 |
| Alat Tulis  |        175000.00 |             21.35 |
| Bumbu Dapur |             0.00 |              0.00 |
+-------------+------------------+-------------------+
```

### Bukti `EXPLAIN` Covering Index untuk `L13` (`idx_transaksi_riwayat`)

Pembuatan _covering index_ `(waktu DESC, pelanggan_id, nomor, metode, total)` mengeliminasi `ALL + Using filesort` pada tabel `transaksi` sehingga MySQL membaca langsung dari index (`type = index`, `key = idx_transaksi_riwayat`, `Extra = Using index`):

```text
+----+-------------+-------+------+-----------------------+-------------+
| id | select_type | table | type | key                   | Extra       |
+----+-------------+-------+------+-----------------------+-------------+
|  1 | SIMPLE      | t     | index| idx_transaksi_riwayat | Using index |
|  1 | SIMPLE      | p     | eq_ref| PRIMARY              | NULL        |
+----+-------------+-------+------+-----------------------+-------------+
```

---

## 6. Kunci Kuis C6 (10 Soal)

1. **C** (`nama LIKE '%teh%'`)
2. **A** (`LIMIT 10 OFFSET 20`)
3. **B** (`WHERE` menyaring baris sebelum dikelompokkan; `HAVING` menyaring kelompok sesudahnya)
4. **D** (`LEFT JOIN` dari `kategori`)
5. **B** (Baris dengan `b.stok NULL` dibuang oleh `WHERE`)
6. **D** (Subquery berisi `NULL`)
7. **A** (Query yang disimpan dengan nama dan dipakai seperti tabel)
8. **C** (`nama LIKE '%Botol'` — diawali wildcard `%`)
9. **B** (`ROLLBACK`)
10. **C** (Stok tidak cukup; aplikasi sebaiknya `ROLLBACK`)
