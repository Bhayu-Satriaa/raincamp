// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

const tiruan = vi.hoisted(() => ({
  sesi: null,
  ip: "203.0.113.10",
  simpanSesi: vi.fn(),
  hapusSesi: vi.fn(),
  simpanPesanKilat: vi.fn(),
  redirect: vi.fn((tujuan) => {
    throw new Error(`REDIRECT:${tujuan}`);
  }),
  updateTag: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: tiruan.redirect,
}));

vi.mock("next/cache", () => ({
  updateTag: tiruan.updateTag,
  cacheTag: vi.fn(),
  cacheLife: vi.fn(),
}));

vi.mock("@/lib/sesi", () => ({
  ambilSesi: async () => tiruan.sesi,
  simpanSesi: tiruan.simpanSesi,
  hapusSesi: tiruan.hapusSesi,
  simpanPesanKilat: tiruan.simpanPesanKilat,
  ambilIpPemohon: async () => tiruan.ip,
  cocokKredensial: (nama, sandi) => nama === "admin" && sandi === "TokoMaju#2026",
}));

import { masuk, keluar, simpanBarang, hapusBarangAksi } from "@/app/admin/aksi";
import { bersihkanSemuaBatasLogin, bolehCobaLogin, catatGagalLogin, JENDELA_BATAS_MS } from "@/lib/batas-login";

function buatFormData(obj) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(obj)) {
    fd.set(k, v);
  }
  return fd;
}

beforeEach(() => {
  vi.clearAllMocks();
  tiruan.sesi = null;
  tiruan.ip = "203.0.113.10";
  bersihkanSemuaBatasLogin();
});

describe("Server Action masuk & keluar (C5 + Keamanan)", () => {
  it("mengembalikan galat per kolom bila nama atau kata sandi kosong", async () => {
    const hasil = await masuk({}, buatFormData({ nama: "", sandi: "" }));
    expect(hasil.galat).toEqual({
      nama: "Nama pengguna wajib diisi.",
      sandi: "Kata sandi wajib diisi.",
    });
  });

  it("mengembalikan pesan umum saat kata sandi salah tanpa mengembalikan kata sandi", async () => {
    const hasil = await masuk({}, buatFormData({ nama: "admin", sandi: "salah" }));
    expect(hasil).toEqual({
      pesan: "Nama pengguna atau kata sandi salah.",
      galat: {},
      nama: "admin",
    });
    expect(tiruan.simpanSesi).not.toHaveBeenCalled();
  });

  it("menyimpan sesi dan mengarahkan ke path /admin yang diminta bila sah", async () => {
    const fd = buatFormData({ nama: "admin", sandi: "TokoMaju#2026", dari: "/admin/barang/baru" });
    await expect(masuk({}, fd)).rejects.toThrow("REDIRECT:/admin/barang/baru");
    expect(tiruan.simpanSesi).toHaveBeenCalledWith("admin");
  });

  it("mencegah open redirect untuk tujuan luar (https://evil.example) dan diarahkan ke /admin", async () => {
    const fd = buatFormData({ nama: "admin", sandi: "TokoMaju#2026", dari: "https://evil.example" });
    await expect(masuk({}, fd)).rejects.toThrow("REDIRECT:/admin");
  });

  it("membatasi percobaan login setelah 5 kali gagal dari satu alamat IP dalam 10 menit (Tantangan)", async () => {
    for (let i = 0; i < 5; i++) {
      const r = await masuk({}, buatFormData({ nama: "admin", sandi: "salah" }));
      expect(r.pesan).toBe("Nama pengguna atau kata sandi salah.");
    }
    const keEnam = await masuk({}, buatFormData({ nama: "admin", sandi: "TokoMaju#2026" }));
    expect(keEnam).toEqual({
      pesan: "Terlalu banyak percobaan. Coba lagi nanti.",
      galat: {},
      nama: "admin",
    });
    expect(tiruan.simpanSesi).not.toHaveBeenCalled();

    // Setelah jendela 10 menit berlalu, IP kembali diizinkan
    const awal = 1_000_000;
    for (let i = 0; i < 5; i++) catatGagalLogin("198.51.100.7", awal);
    expect(bolehCobaLogin("198.51.100.7", awal + 1000)).toBe(false);
    expect(bolehCobaLogin("198.51.100.7", awal + JENDELA_BATAS_MS + 1)).toBe(true);
  });

  it("keluar menghapus sesi dan mengarahkan ke /login", async () => {
    await expect(keluar()).rejects.toThrow("REDIRECT:/login");
    expect(tiruan.hapusSesi).toHaveBeenCalledOnce();
  });

  it("simpanBarang dan hapusBarangAksi menolak pemanggilan langsung tanpa sesi", async () => {
    await expect(simpanBarang({}, buatFormData({}))).rejects.toThrow("REDIRECT:/login");
    await expect(hapusBarangAksi(buatFormData({ id: "12" }))).rejects.toThrow("REDIRECT:/login");
  });
});
