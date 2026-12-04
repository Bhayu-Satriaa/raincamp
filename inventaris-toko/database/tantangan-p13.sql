-- =====================================================================
-- tantangan-p13.sql — Tantangan Kategori Siap (Pertemuan 13)
-- Jalankan SETELAH inventaris.sql dan objek.sql.
-- 1) L21: Penjualan per pelanggan per minggu dengan YEARWEEK(waktu, 1)
-- 2) L22: Persentase kontribusi setiap kategori terhadap pendapatan kotor
-- 3) Index covering untuk L13 + bukti EXPLAIN bahwa index terpakai
-- =====================================================================
USE inventaris_toko;

-- L21. Berapa total penjualan per pelanggan pada setiap minggu ISO (Senin-Minggu)?
--      YEARWEEK(waktu, 1) mengelompokkan tanggal ke minggu kalender (mode 1 = pekan mulai Senin).
--      LEFT JOIN + COALESCE menjaga transaksi pelanggan umum (pelanggan_id NULL) tetap terhitung.
--      Dipakai: halaman analitik mingguan admin (pengayaan P16).
SELECT YEARWEEK(t.waktu, 1)          AS minggu,
       COALESCE(p.nama, 'Umum')      AS pelanggan,
       COUNT(t.id)                   AS transaksi,
       SUM(t.total)                  AS total_penjualan
FROM transaksi t
LEFT JOIN pelanggan p ON p.id = t.pelanggan_id
GROUP BY YEARWEEK(t.waktu, 1), p.id, p.nama
ORDER BY minggu, total_penjualan DESC;

-- L22. Berapa persentase kontribusi setiap kategori terhadap total pendapatan kotor toko?
--      Menggabungkan LEFT JOIN 3 tabel + COALESCE dengan subquery skalar total seluruh subtotal
--      sehingga semua kategori tampil (termasuk Bumbu Dapur 0,00%) dan jumlahnya genap 100%.
--      Dipakai: grafik proporsi kategori di halaman laporan (pengayaan P16).
SELECT k.nama AS kategori,
       COALESCE(SUM(d.subtotal), 0) AS pendapatan_kotor,
       ROUND(
         COALESCE(SUM(d.subtotal), 0) * 100 / (SELECT SUM(subtotal) FROM detail_transaksi),
         2
       ) AS persen_kontribusi
FROM kategori k
LEFT JOIN barang b           ON b.kategori_id = k.id
LEFT JOIN detail_transaksi d ON d.barang_id = b.id
GROUP BY k.id, k.nama
ORDER BY pendapatan_kotor DESC, k.nama;

-- Index untuk L13 (5 transaksi terbaru beserta pelanggan).
-- Pada tabel kecil (10 baris), index satu kolom (waktu) dilewati optimizer MySQL 8.0 (ALL + filesort)
-- karena biaya bookmark lookup ke clustered index lebih mahal daripada baca memori.
-- Covering index (waktu DESC, pelanggan_id, nomor, metode, total) membuat MySQL membaca 5 baris
-- langsung dari index secara menurun (type = index, key = idx_transaksi_riwayat, Extra = Using index).
CREATE INDEX idx_transaksi_riwayat
  ON transaksi (waktu DESC, pelanggan_id, nomor, metode, total);

EXPLAIN
SELECT t.nomor, t.waktu, COALESCE(p.nama, 'Umum') AS pelanggan, t.metode, t.total
FROM transaksi t
LEFT JOIN pelanggan p ON p.id = t.pelanggan_id
ORDER BY t.waktu DESC
LIMIT 5;
