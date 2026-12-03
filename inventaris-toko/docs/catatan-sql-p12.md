# Dokumentasi & Bukti Portofolio Pertemuan 12: MySQL dan SQL Dasar

- **Unit Kompetensi SKKNI:** `J.620100.020.02` — Menggunakan SQL
- **Server Database Uji:** MySQL `8.0.30` (Laragon Windows x64)
- **Database:** `inventaris_toko` (`CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)

---

## 1. Normalisasi 1NF–3NF & Pengecualian yang Disengaja

1. **1NF (Bentuk Normal Pertama):** Memecah kolom barang berulang pada buku kas nota (`Sabun Cuci Piring 4×15.000; Sabun Mandi 6×4.500; ...`) sehingga setiap sel bernilai atomik (satu baris untuk setiap barang dalam satu nota).
2. **2NF (Bentuk Normal Kedua):** Memisahkan atribut yang hanya bergantung pada sebagian kunci gabungan `(no_nota, kode_barang)`: data nota (`waktu`, `pelanggan`, `metode`, ringkasan bayar) masuk ke `transaksi`, data master barang (`nama`, `kategori`, `harga`, `stok`, `satuan`) masuk ke `barang`, dan rincian pembelian (`jumlah`, `harga`, `subtotal`) tinggal di tabel penghubung `detail_transaksi`.
3. **3NF (Bentuk Normal Ketiga):** Menghilangkan ketergantungan transitif: atribut `telepon`, `email`, dan `alamat` dipindahkan ke tabel `pelanggan` (`transaksi.pelanggan_id`), sementara `nama` dan `keterangan` kategori dipindahkan ke tabel `kategori` (`barang.kategori_id`).

**Pengecualian Denormalisasi yang Disengaja:**

- `detail_transaksi.harga` menyimpan harga **pada saat transaksi terjadi** agar kenaikan `barang.harga` di masa depan tidak mengubah catatan struk historis.
- `transaksi.subtotal`, `persen_diskon`, `diskon`, dan `total` disimpan sebagai salinan struk resmi (sesuai rumus `hitungRingkasan()` pada Pertemuan 7) dan dijaga konsistensinya melalui `database/cek-inventaris.sql`.

---

## 2. Keluaran Bersih `database/cek-inventaris.sql`

Bagian 2, 3, dan 4 (`HARUS KOSONG`) menghasilkan **0 baris anomali**:

```text
+------------------+-------+
| tabel            | baris |
+------------------+-------+
| kategori         |     5 |
| barang           |    12 |
| pelanggan        |     8 |
| transaksi        |    10 |
| detail_transaksi |    27 |
+------------------+-------+

+------------------+------------------------+-------------+
| tabel            | nama                   | jenis       |
+------------------+------------------------+-------------+
| barang           | ck_barang_harga        | CHECK       |
| barang           | ck_barang_stok         | CHECK       |
| barang           | fk_barang_kategori     | FOREIGN KEY |
| barang           | PRIMARY                | PRIMARY KEY |
| barang           | uk_barang_kode         | UNIQUE      |
| detail_transaksi | ck_detail_jumlah       | CHECK       |
| detail_transaksi | fk_detail_barang       | FOREIGN KEY |
| detail_transaksi | fk_detail_transaksi    | FOREIGN KEY |
| detail_transaksi | PRIMARY                | PRIMARY KEY |
| detail_transaksi | uk_detail_barang       | UNIQUE      |
| kategori         | PRIMARY                | PRIMARY KEY |
| kategori         | uk_kategori_kode       | UNIQUE      |
| kategori         | uk_kategori_nama       | UNIQUE      |
| pelanggan        | PRIMARY                | PRIMARY KEY |
| pelanggan        | uk_pelanggan_kode      | UNIQUE      |
| pelanggan        | uk_pelanggan_telepon   | UNIQUE      |
| transaksi        | ck_transaksi_bayar     | CHECK       |
| transaksi        | fk_transaksi_pelanggan | FOREIGN KEY |
| transaksi        | PRIMARY                | PRIMARY KEY |
| transaksi        | uk_transaksi_nomor     | UNIQUE      |
+------------------+------------------------+-------------+
```

---

## 3. Bukti Pengujian Galat Constraint & Mode Aman (MySQL 8.0.30)

| Skenario Uji                             | Perintah Uji                                                  | Keluaran Asli MySQL 8.0.30                                                                                                                         |
| :--------------------------------------- | :------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A2.2** Tabel anak sebelum induk        | `CREATE TABLE barang` sebelum `kategori`                      | `ERROR 1824 (HY000): Failed to open the referenced table 'kategori'`                                                                               |
| **A2.3** Tipe FK tidak sama dengan PK    | `kategori_id INT` merujuk `id INT UNSIGNED`                   | `ERROR 3780 (HY000): Referencing column 'kategori_id' and referenced column 'id' in foreign key constraint 'fk_barang_kategori' are incompatible.` |
| **A3.8** Update tanpa `WHERE` kunci      | `SET SQL_SAFE_UPDATES = 1; UPDATE barang SET satuan = 'pcs';` | `ERROR 1175 (HY000): You are using safe update mode and you tried to update a table without a WHERE that uses a KEY column.`                       |
| **B.4** Duplikasi `UNIQUE` kode barang   | `INSERT INTO barang ... VALUES ('ATK-001', ...)`              | `ERROR 1062 (23000): Duplicate entry 'ATK-001' for key 'barang.uk_barang_kode'`                                                                    |
| **B.5** Rujukan `FOREIGN KEY` tidak ada  | `INSERT INTO barang ... kategori_id = 9`                      | `ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (... fk_barang_kategori ...)`                                |
| **B.6** Pelanggaran `CHECK` stok negatif | `INSERT INTO barang ... stok = -3`                            | `ERROR 3819 (HY000): Check constraint 'ck_barang_stok' is violated.`                                                                               |
| **B.7** Pelanggaran `NOT NULL`           | `INSERT INTO barang ... nama = NULL`                          | `ERROR 1048 (23000): Column 'nama' cannot be null`                                                                                                 |
| **B.8** Hapus induk kategori terpakai    | `DELETE FROM kategori WHERE id = 1;`                          | `ERROR 1451 (23000): Cannot delete or update a parent row: a foreign key constraint fails (... fk_barang_kategori ...)`                            |
| **B.9** Hapus barang yang pernah terjual | `DELETE FROM barang WHERE id = 1;`                            | `ERROR 1451 (23000): Cannot delete or update a parent row: a foreign key constraint fails (... fk_detail_barang ...)`                              |
| **B.10** Nilai di luar daftar `ENUM`     | `INSERT INTO transaksi ... metode = 'debit'`                  | `ERROR 1265 (01000): Data truncated for column 'metode' at row 1`                                                                                  |

---

## 4. Tantangan Kategori Siap (`database/tantangan-siap.sql` & `database/erd-tantangan.svg`)

Gambar vektor SVG lengkap tersedia di `database/erd-tantangan.svg`. ERD pengayaan 6 tabel dengan penambahan entitas `pemasok` (`ON DELETE SET NULL`) dan constraint `ck_detail_subtotal`:

```mermaid
erDiagram
    kategori ||--o{ barang : memiliki
    pemasok |o--o{ barang : memasok
    barang ||--o{ detail_transaksi : "dijual di"
    transaksi ||--|{ detail_transaksi : berisi
    pelanggan |o--o{ transaksi : melakukan

    pemasok {
        INT_UNSIGNED id PK
        VARCHAR10 kode UK
        VARCHAR100 nama
        VARCHAR15 telepon UK
    }
    barang {
        INT_UNSIGNED id PK
        VARCHAR10 kode UK
        VARCHAR100 nama
        INT_UNSIGNED kategori_id FK
        INT_UNSIGNED pemasok_id FK
        DECIMAL12_2 harga
        INT stok
        VARCHAR20 satuan
    }
```

Bukti uji salah hitung `subtotal` (`3 × 3000 = 9000`, dimasukkan `9999`):

```text
INSERT INTO detail_transaksi (transaksi_id, barang_id, jumlah, harga, subtotal)
VALUES (1, 2, 3, 3000, 9999);
--> ERROR 3819 (HY000): Check constraint 'ck_detail_subtotal' is violated.
```

---

## 5. Verifikasi Ekspor & Impor (`mysqldump` — Sesi C3)

1. Ekspor `mysqldump -u root inventaris_toko > cadangan.sql` menghasilkan 5 `CREATE TABLE` tanpa `CREATE DATABASE`.
2. Impor ke database baru `uji_impor` berhasil memulihkan seluruh 27 rincian transaksi:
   ```text
   SELECT COUNT(*) AS detail_di_uji_impor FROM uji_impor.detail_transaksi;
   --> 27
   ```
3. Database sementara `uji_impor` dan berkas `cadangan.sql` telah dihapus kembali, serta `cadangan.sql` telah ditambahkan ke `.gitignore`.

---

## 6. Kunci Kuis C5 & 5 Query Mandiri C6

### Jawaban Kuis C5

1. **A** (`Primary key`)
2. **C** (`Foreign key`)
3. **D** (`DECIMAL(12,2)`)
4. **A** (`Tabel penghubung detail_transaksi`)
5. **A** (`1NF` — nilai berulang dalam satu sel)
6. **C** (`3NF` — ketergantungan transitif `nama_kategori` pada `kategori_id`)
7. **C** (`ALTER TABLE`)
8. **B** (`Mengubah semua baris, di sini ditolak CHECK harga > 0`)
9. **D** (`Masih ada barang yang merujuk kategori 1 dengan ON DELETE RESTRICT`)
10. **B** (`WHERE email IS NULL`)

### 5 Kalimat & Query Mandiri (C6)

```sql
-- M1. Tampilkan 5 barang dengan stok terbanyak untuk mengecek ketersediaan gudang.
SELECT kode, nama, stok, satuan FROM barang ORDER BY stok DESC, nama ASC LIMIT 5;

-- M2. Tampilkan daftar transaksi pembayaran QRIS dari nilai belanja terbesar.
SELECT nomor, waktu, total FROM transaksi WHERE metode = 'qris' ORDER BY total DESC;

-- M3. Tampilkan pelanggan yang sudah memiliki alamat email terdaftar, urut abjad nama.
SELECT kode, nama, email FROM pelanggan WHERE email IS NOT NULL ORDER BY nama ASC;

-- M4. Tampilkan transaksi tunai yang memberikan uang kembalian lebih dari Rp 20.000.
SELECT nomor, total, bayar, kembalian FROM transaksi WHERE metode = 'tunai' AND kembalian > 20000 ORDER BY kembalian DESC;

-- M5. Tampilkan barang kategori Alat Tulis atau Kebersihan yang stoknya masih tersedia (> 0).
SELECT kode, nama, kategori_id, harga, stok FROM barang WHERE kategori_id IN (1, 4) AND stok > 0 ORDER BY kategori_id ASC, harga ASC;
```

---

## 7. Jawaban 12 Soal Latihan Konsep (`1-materi.pdf` Hal. 13–14)

1. **Beda Primary Key & Foreign Key:** _Primary key_ adalah identitas unik dan wajib isi untuk setiap baris dalam tabel (`barang.id`), sedangkan _foreign key_ adalah kolom perujuk ke _primary key_ tabel induk (`barang.kategori_id` $\rightarrow$ `kategori.id`).
2. **Mengapa `barang` punya `id` sekaligus `kode`:** `kode` (`ATK-001`) bernilai bisnis dan bisa diubah pemilik toko, sedangkan `id` adalah _surrogate key_ permanen yang menjadi rujukan aman bagi tabel lain (`detail_transaksi.barang_id`).
3. **Tipe data harga, telepon, dan tanggal daftar:** Harga memakai `DECIMAL(12,2)` (presisi uang tanpa galat pembulatan floating-point), nomor telepon memakai `VARCHAR(15)` (angka `0` di depan tidak hilang dan tidak dihitung matematis), serta tanggal daftar memakai `DATE`.
4. **Penyimpanan relasi banyak-ke-banyak (`transaksi` $\leftrightarrow$ `barang`):** Dipecah menggunakan tabel penghubung `detail_transaksi` yang menyimpan pasangan `transaksi_id` dan `barang_id` (satu baris per barang dalam satu struk).
5. **Tabel `barang` menyimpan `kategori_id` dan `nama_kategori`:** Melanggar **3NF** karena `nama_kategori` bergantung transitif pada `kategori_id`, bukan langsung pada `barang.id`. Perbaikannya: simpan `nama` di tabel `kategori` dan cukup simpan `kategori_id` di `barang`.
6. **Apakah `detail_transaksi.harga` melanggar normalisasi:** Tidak. Kolom tersebut mencatat harga historis pada saat transaksi berlangsung sehingga perubahan `barang.harga` di kemudian hari tidak mengubah struk lama.
7. **Menambah kolom `stok_minimum`:**
   `ALTER TABLE barang ADD COLUMN stok_minimum INT NOT NULL DEFAULT 5 AFTER stok;`
8. **Menambah stok Teh Botol (`MNM-002`) sebanyak 24:**
   `UPDATE barang SET stok = stok + 24 WHERE kode = 'MNM-002';`
9. **Hasil `DELETE FROM kategori WHERE id = 4;`:** Ditolak dengan `ERROR 1451` karena kategori Kebersihan (`id = 4`) masih dirujuk oleh 3 baris barang dan memakai aturan `ON DELETE RESTRICT`.
10. **Mengapa `WHERE email = NULL` kosong:** Di SQL, perbandingan `= NULL` menghasilkan `UNKNOWN` (tidak pernah bernilai benar). Sintaks yang benar adalah `WHERE email IS NULL`.
11. **Query barang Kebersihan (`kategori_id = 4`) harga minimal 10.000 urut termurah:**
    `SELECT kode, nama, harga FROM barang WHERE kategori_id = 4 AND harga >= 10000 ORDER BY harga ASC;` (_Pasta Gigi_ `12000.00`, lalu _Sabun Cuci Piring_ `15000.00`).
12. **Mengapa `DROP DATABASE IF EXISTS` dilarang di produksi:** Karena perintah tersebut menghapus seluruh database beserta seluruh data transaksi pelanggan secara permanen tanpa dapat dibatalkan.
