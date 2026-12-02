import { ambilSemuaBarang, simpanSemuaBarang } from "@/lib/repo-barang";
import { tambahBarang } from "@/lib/barang";
import { terapkanKueri } from "@/lib/kueri";
import { skemaBarang, galatPerKolom } from "@/lib/skema";
import { gagal, bacaJson, wajibAdmin } from "@/lib/respons";
import { ambilSesi } from "@/lib/sesi";
import { revalidateTag } from "next/cache";
import { TAG_BARANG } from "@/lib/data-barang-server";

// GET /api/barang?kata=sabun&kategori=Kebersihan -> 200 [barang, ...]
// Tantangan: bila ?urut= atau ?halaman= dikirim -> 200 { data, total, totalHalaman, halaman }
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const kata = (searchParams.get("kata") ?? "").trim().toLowerCase();
  const kategori = searchParams.get("kategori") ?? "";

  const daftar = await ambilSemuaBarang();

  if (searchParams.has("urut") || searchParams.has("halaman")) {
    const urut = searchParams.get("urut") ?? "nama-naik";
    const halamanMentah = Number(searchParams.get("halaman") ?? 1);
    const halaman = Number.isInteger(halamanMentah) && halamanMentah >= 1 ? halamanMentah : 1;
    const perHalamanMentah = Number(searchParams.get("perHalaman") ?? 5);
    const perHalaman = Number.isInteger(perHalamanMentah) && perHalamanMentah >= 1 ? perHalamanMentah : 5;
    return Response.json(terapkanKueri(daftar, { kata, kategori, urut, halaman, perHalaman }));
  }

  const hasil = daftar
    .filter((b) => !kata || b.nama.toLowerCase().includes(kata) || b.kode.toLowerCase().includes(kata))
    .filter((b) => !kategori || b.kategori === kategori);

  return Response.json(hasil);
}

// POST /api/barang  body: { kode, nama, kategori, harga, stok, satuan } -> 201 barang baru
export async function POST(request) {
  const tolak = await wajibAdmin(ambilSesi); // 401 bila belum masuk
  if (tolak) return tolak;

  const isian = await bacaJson(request);
  if (!isian) return gagal(400, "Body harus berupa JSON.");

  const hasil = skemaBarang.safeParse(isian);
  if (!hasil.success) return gagal(400, "Data barang tidak valid.", galatPerKolom(hasil));

  const daftar = await ambilSemuaBarang();
  if (daftar.some((b) => b.kode === hasil.data.kode)) {
    return gagal(409, `Kode ${hasil.data.kode} sudah dipakai barang lain.`, {
      kode: "Kode sudah dipakai barang lain.",
    });
  }

  const baru = tambahBarang(daftar, hasil.data);
  await simpanSemuaBarang(baru);
  revalidateTag(TAG_BARANG, { expire: 0 });

  const barang = baru.at(-1);
  return Response.json(barang, { status: 201, headers: { Location: `/api/barang/${barang.id}` } });
}
