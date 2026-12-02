// lib/batas-login.js — pembatas percobaan login gagal per alamat IP di memori server.

/** Maksimal percobaan login gagal yang diizinkan dalam satu jendela waktu. */
export const MAKS_PERCOBAAN_LOGIN = 5;

/** Durasi jendela pembatasan percobaan login (10 menit dalam milidetik). */
export const JENDELA_BATAS_MS = 10 * 60 * 1000;

const catatanPercobaan = new Map();

/**
 * Periksa apakah alamat IP masih boleh mencoba login.
 * @param {string} ip Alamat IP pemohon
 * @param {number} [sekarang] Waktu saat ini dalam milidetik (untuk pengujian)
 * @returns {boolean} true bila masih diizinkan, false bila sudah mencapai batas gagal
 */
export function bolehCobaLogin(ip, sekarang = Date.now()) {
  const data = catatanPercobaan.get(ip);
  if (!data) return true;
  if (sekarang >= data.berakhirPada) {
    catatanPercobaan.delete(ip);
    return true;
  }
  return data.jumlah < MAKS_PERCOBAAN_LOGIN;
}

/**
 * Catat satu percobaan login gagal untuk alamat IP tertentu.
 * @param {string} ip Alamat IP pemohon
 * @param {number} [sekarang] Waktu saat ini dalam milidetik (untuk pengujian)
 * @returns {number} Total kegagalan tercatat dalam jendela aktif
 */
export function catatGagalLogin(ip, sekarang = Date.now()) {
  const data = catatanPercobaan.get(ip);
  if (!data || sekarang >= data.berakhirPada) {
    catatanPercobaan.set(ip, { jumlah: 1, berakhirPada: sekarang + JENDELA_BATAS_MS });
    return 1;
  }
  const baru = data.jumlah + 1;
  catatanPercobaan.set(ip, { jumlah: baru, berakhirPada: data.berakhirPada });
  return baru;
}

/**
 * Bersihkan catatan kegagalan login untuk satu alamat IP setelah berhasil masuk.
 * @param {string} ip Alamat IP pemohon
 * @returns {void} Tidak mengembalikan nilai
 */
export function resetGagalLogin(ip) {
  catatanPercobaan.delete(ip);
}

/**
 * Kosongkan seluruh catatan percobaan login (dipakai saat pengujian otomatis).
 * @returns {void} Tidak mengembalikan nilai
 */
export function bersihkanSemuaBatasLogin() {
  catatanPercobaan.clear();
}
