// lib/sesi.js — sesi admin di cookie. Hanya untuk server (Server Component, Server Action, Route Handler).
import "server-only";
import { cookies, headers } from "next/headers";
import { timingSafeEqual } from "node:crypto";
import { buatToken, bacaToken, NAMA_COOKIE, LAMA_SESI } from "./token.js";

/** Nama cookie pesan singkat (flash message) untuk notifikasi sukses admin. */
export const NAMA_COOKIE_KILAT = "kilat";

/**
 * Sesi yang sedang masuk, dibaca dari cookie.
 * @returns {Promise<{ nama: string } | null>} null bila belum masuk
 */
export async function ambilSesi() {
  const cookieStore = await cookies();
  return bacaToken(cookieStore.get(NAMA_COOKIE)?.value);
}

/**
 * Simpan sesi baru di cookie httpOnly.
 * @param {string} nama Nama pengguna
 * @returns {Promise<void>} Selesai menyimpan cookie sesi
 */
export async function simpanSesi(nama) {
  const cookieStore = await cookies();
  cookieStore.set(NAMA_COOKIE, await buatToken({ nama }), {
    httpOnly: true, // tidak bisa dibaca JavaScript di browser
    secure: process.env.NODE_ENV === "production", // hanya lewat HTTPS saat produksi
    sameSite: "lax",
    path: "/",
    maxAge: LAMA_SESI,
  });
}

/**
 * Hapus cookie sesi (keluar).
 * @returns {Promise<void>} Selesai menghapus cookie sesi
 */
export async function hapusSesi() {
  const cookieStore = await cookies();
  cookieStore.delete(NAMA_COOKIE);
}

/**
 * Simpan pesan sukses singkat (flash message) di cookie agar tampil satu kali setelah redirect.
 * @param {string} pesan Teks pesan sukses untuk ditampilkan di halaman tujuan
 * @returns {Promise<void>} Selesai menyimpan cookie kilat
 */
export async function simpanPesanKilat(pesan) {
  const cookieStore = await cookies();
  cookieStore.set(NAMA_COOKIE_KILAT, pesan, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 10,
  });
}

/**
 * Baca pesan singkat (flash message) dari cookie.
 * @returns {Promise<string | null>} Pesan sukses atau null bila tidak ada
 */
export async function ambilPesanKilat() {
  const cookieStore = await cookies();
  return cookieStore.get(NAMA_COOKIE_KILAT)?.value ?? null;
}

/**
 * Ambil alamat IP pemohon dari header HTTP permintaan aktif.
 * @returns {Promise<string>} Alamat IP pemohon atau "lokal" bila tidak tersedia
 */
export async function ambilIpPemohon() {
  const daftarHeader = await headers();
  return daftarHeader.get("x-forwarded-for")?.split(",")[0]?.trim() || daftarHeader.get("x-real-ip") || "lokal";
}

/**
 * Cocokkan kredensial dengan .env.local. Perbandingan waktu-tetap mencegah tebakan lewat lama respons.
 * @param {string} nama Nama pengguna dari form
 * @param {string} sandi Kata sandi dari form
 * @returns {boolean} true bila cocok
 */
export function cocokKredensial(nama, sandi) {
  const sama = (a, b) => {
    const x = Buffer.from(String(a));
    const y = Buffer.from(String(b ?? ""));
    return x.length === y.length && timingSafeEqual(x, y);
  };
  return sama(nama, process.env.ADMIN_USERNAME) && sama(sandi, process.env.ADMIN_PASSWORD);
}
