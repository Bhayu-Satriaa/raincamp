-- =====================================================================
-- tantangan-siap.sql — Tantangan Kategori Siap (Pertemuan 12)
-- Jalankan SETELAH inventaris.sql.
-- 1) Tabel pemasok (3 baris) + barang.pemasok_id (NULL, ON DELETE SET NULL)
-- 2) CHECK ck_detail_subtotal (subtotal = harga * jumlah) pada detail_transaksi
-- Untuk kembali ke skema 5 tabel standar, jalankan ulang inventaris.sql.
-- =====================================================================
USE inventaris_toko;

-- 1. Buat tabel induk pemasok
CREATE TABLE pemasok (
  id      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  kode    VARCHAR(10)  NOT NULL,
  nama    VARCHAR(100) NOT NULL,
  telepon VARCHAR(15)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_pemasok_kode (kode),
  UNIQUE KEY uk_pemasok_telepon (telepon)
) ENGINE=InnoDB;

INSERT INTO pemasok (id, kode, nama, telepon) VALUES
  (1, 'PMS-001', 'PT Sumber Alat Tulis Nusantara', '081122334401'),
  (2, 'PMS-002', 'CV Pangan Makmur Sejahtera', '081122334402'),
  (3, 'PMS-003', 'UD Bersih Segar Abadi', '081122334403');

-- 2. Tambahkan kolom pemasok_id ke tabel barang (boleh NULL, ON DELETE SET NULL)
ALTER TABLE barang
  ADD COLUMN pemasok_id INT UNSIGNED NULL AFTER kategori_id,
  ADD CONSTRAINT fk_barang_pemasok FOREIGN KEY (pemasok_id)
    REFERENCES pemasok (id) ON UPDATE CASCADE ON DELETE SET NULL;

UPDATE barang SET pemasok_id = 1 WHERE kategori_id = 1;
UPDATE barang SET pemasok_id = 2 WHERE kategori_id IN (2, 3);
UPDATE barang SET pemasok_id = 3 WHERE kategori_id = 4;

-- 3. Tambahkan CHECK di detail_transaksi agar subtotal = harga * jumlah
ALTER TABLE detail_transaksi
  ADD CONSTRAINT ck_detail_subtotal CHECK (subtotal = harga * jumlah);

-- Pemeriksaan hasil tantangan
SELECT id, kode, nama, telepon FROM pemasok;
SELECT id, kode, nama, kategori_id, pemasok_id FROM barang ORDER BY id;

-- Contoh uji INSERT salah hitung (jalankan manual untuk melihat ERROR 3819):
-- INSERT INTO detail_transaksi (transaksi_id, barang_id, jumlah, harga, subtotal)
-- VALUES (1, 2, 3, 3000, 9999);
