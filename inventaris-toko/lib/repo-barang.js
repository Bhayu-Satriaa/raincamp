// lib/repo-barang.js — akses data barang di MySQL. HANYA untuk kode server
// (Server Component, Server Action, Route Handler). Pertemuan 10–13: berkas JSON; mulai Pertemuan 14: MySQL.
// Semua nilai dari pengguna dikirim sebagai parameter (?), TIDAK PERNAH ditempel ke teks SQL.
import { pool } from "./db.js";

/** Kolom yang dikirim ke aplikasi. Bentuknya sama dengan data JSON lama: kategori berupa nama. */
const KOLOM = `b.id, b.kode, b.nama, k.nama AS kategori, b.harga, b.stok, b.satuan`;
const SUMBER = `barang b INNER JOIN kategori k ON k.id = b.kategori_id`;

/**
 * Ubah id dari URL/form menjadi bilangan bulat positif.
 * @param {unknown} id Nilai mentah ("12", 12, "abc")
 * @returns {number|null} Id yang sah, atau null
 */
function idSah(id) {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/**
 * Ambil semua barang berurutan menurut id.
 * @returns {Promise<Object[]>} Daftar barang
 */
export async function ambilSemuaBarang() {
  const [baris] = await pool.query(`SELECT ${KOLOM} FROM ${SUMBER} ORDER BY b.id`);
  return baris;
}

/**
 * Saring barang langsung di SQL berdasarkan kata kunci (nama/kode LIKE ?) dan nama kategori.
 * Tanda % ditambahkan pada nilai parameter, bukan dirangkai ke teks SQL.
 * @param {{kata?: string, kategori?: string}} [opsi] Kriteria penyaringan
 * @returns {Promise<Object[]>} Daftar barang hasil saringan urut id
 */
export async function saringBarang({ kata = "", kategori = "" } = {}) {
  const k = String(kata).trim();
  const kat = String(kategori);
  const pola = `%${k}%`;
  const [baris] = await pool.execute(
    `SELECT ${KOLOM} FROM ${SUMBER}
     WHERE (? = '' OR b.nama LIKE ? OR b.kode LIKE ?)
       AND (? = '' OR k.nama = ?)
     ORDER BY b.id`,
    [k, pola, pola, kat, kat],
  );
  return baris;
}

/**
 * Ambil satu barang menurut id.
 * @param {unknown} id Id barang
 * @returns {Promise<Object|null>} Barang, atau null bila tidak ada
 */
export async function ambilBarang(id) {
  const n = idSah(id);
  if (n === null) return null;
  const [baris] = await pool.execute(`SELECT ${KOLOM} FROM ${SUMBER} WHERE b.id = ?`, [n]);
  return baris[0] ?? null;
}

/**
 * Ambil satu barang menurut kode barang unik (misalnya "ATK-001").
 * @param {string} kode Kode barang
 * @returns {Promise<Object|null>} Barang, atau null bila tidak ditemukan
 */
export async function ambilBarangByKode(kode) {
  if (typeof kode !== "string" || kode.trim() === "") return null;
  const [baris] = await pool.execute(`SELECT ${KOLOM} FROM ${SUMBER} WHERE b.kode = ?`, [kode]);
  return baris[0] ?? null;
}

/**
 * Apakah kode sudah dipakai barang lain?
 * @param {string} kode Kode barang
 * @param {number|null} [kecualiId] Id barang yang sedang diedit (boleh memakai kodenya sendiri)
 * @returns {Promise<boolean>} true bila sudah dipakai
 */
export async function kodeDipakai(kode, kecualiId = null) {
  const [baris] = await pool.execute(`SELECT id FROM barang WHERE kode = ? AND id <> ?`, [kode, kecualiId ?? 0]);
  return baris.length > 0;
}

/**
 * Simpan barang baru. Nama kategori diterjemahkan menjadi kategori_id di dalam query.
 * @param {{kode: string, nama: string, kategori: string, harga: number, stok: number, satuan: string}} data Data tervalidasi
 * @returns {Promise<Object|null>} Barang yang baru disimpan (dengan id)
 */
export async function simpanBarangBaru(data) {
  const [hasil] = await pool.execute(
    `INSERT INTO barang (kode, nama, kategori_id, harga, stok, satuan)
     SELECT ?, ?, k.id, ?, ?, ? FROM kategori k WHERE k.nama = ?`,
    [data.kode, data.nama, data.harga, data.stok, data.satuan, data.kategori],
  );
  if (hasil.affectedRows === 0) throw new Error(`Kategori "${data.kategori}" tidak ada di database.`);
  return ambilBarang(hasil.insertId);
}

/**
 * Ubah data barang.
 * @param {unknown} id Id barang
 * @param {{kode: string, nama: string, kategori: string, harga: number, stok: number, satuan: string}} data Data tervalidasi
 * @returns {Promise<Object|null>} Barang setelah diubah, atau null bila id tidak ada
 */
export async function perbaruiBarang(id, data) {
  const n = idSah(id);
  if (n === null) return null;
  const [hasil] = await pool.execute(
    `UPDATE barang b INNER JOIN kategori k ON k.nama = ?
     SET b.kode = ?, b.nama = ?, b.kategori_id = k.id, b.harga = ?, b.stok = ?, b.satuan = ?
     WHERE b.id = ?`,
    [data.kategori, data.kode, data.nama, data.harga, data.stok, data.satuan, n],
  );
  return hasil.affectedRows === 0 ? null : ambilBarang(n);
}

/**
 * Hapus barang. Barang yang pernah terjual ditolak database (ERROR 1451, foreign key);
 * penanganannya di Pertemuan 15.
 * @param {unknown} id Id barang
 * @returns {Promise<boolean>} true bila ada baris yang terhapus
 */
export async function hapusBarangById(id) {
  const n = idSah(id);
  if (n === null) return false;
  const [hasil] = await pool.execute(`DELETE FROM barang WHERE id = ?`, [n]);
  return hasil.affectedRows > 0;
}

/**
 * SEMENTARA (Pertemuan 14): kurangi stok setiap barang yang dibeli, tanpa transaksi database
 * dan tanpa menyimpan struk. Pertemuan 16 menggantinya dengan transaksi (beginTransaction/commit/rollback).
 * @param {{id: number, jumlah: number}[]} item Isi keranjang
 * @returns {Promise<void>} Selesai mengurangi stok barang
 */
export async function kurangiStokBarang(item) {
  for (const { id, jumlah } of item) {
    await pool.execute(`UPDATE barang SET stok = stok - ? WHERE id = ? AND stok >= ?`, [jumlah, id, jumlah]);
  }
}
