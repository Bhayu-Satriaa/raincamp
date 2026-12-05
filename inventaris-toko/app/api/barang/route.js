import { revalidateTag } from "next/cache";
import { ambilSemuaBarang, saringBarang, kodeDipakai, simpanBarangBaru } from "@/lib/repo-barang";
import { terapkanKueri } from "@/lib/kueri";
import { TAG_BARANG } from "@/lib/data-barang-server";
import { skemaBarang, galatPerKolom } from "@/lib/skema";
import { gagal, bacaJson, wajibAdmin } from "@/lib/respons";
import { ambilSesi } from "@/lib/sesi";

// GET /api/barang?kata=sabun&kategori=Kebersihan -> 200 [barang, ...]
// Tantangan P10: bila ?urut= atau ?halaman= dikirim -> 200 { data, total, totalHalaman, halaman }
// Tantangan P14: penyaringan ?kata= dan ?kategori= dilakukan langsung di SQL (saringBarang)
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const kata = (searchParams.get("kata") ?? "").trim();
  const kategori = searchParams.get("kategori") ?? "";

  if (searchParams.has("urut") || searchParams.has("halaman")) {
    const daftar = await ambilSemuaBarang();
    const urut = searchParams.get("urut") ?? "nama-naik";
    const halamanMentah = Number(searchParams.get("halaman") ?? 1);
    const halaman = Number.isInteger(halamanMentah) && halamanMentah >= 1 ? halamanMentah : 1;
    const perHalamanMentah = Number(searchParams.get("perHalaman") ?? 5);
    const perHalaman = Number.isInteger(perHalamanMentah) && perHalamanMentah >= 1 ? perHalamanMentah : 5;
    return Response.json(terapkanKueri(daftar, { kata, kategori, urut, halaman, perHalaman }));
  }

  return Response.json(await saringBarang({ kata, kategori }));
}

// POST /api/barang  body: { kode, nama, kategori, harga, stok, satuan } -> 201 barang baru
export async function POST(request) {
  const tolak = await wajibAdmin(ambilSesi); // 401 bila belum masuk
  if (tolak) return tolak;

  const isian = await bacaJson(request);
  if (!isian) return gagal(400, "Body harus berupa JSON.");

  const hasil = skemaBarang.safeParse(isian);
  if (!hasil.success) return gagal(400, "Data barang tidak valid.", galatPerKolom(hasil));

  if (await kodeDipakai(hasil.data.kode)) {
    return gagal(409, `Kode ${hasil.data.kode} sudah dipakai barang lain.`, {
      kode: "Kode sudah dipakai barang lain.",
    });
  }

  const barang = await simpanBarangBaru(hasil.data);
  revalidateTag(TAG_BARANG, { expire: 0 }); // Beranda dan Detail langsung memakai data baru
  return Response.json(barang, { status: 201, headers: { Location: `/api/barang/${barang.id}` } });
}
