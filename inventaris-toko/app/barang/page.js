import Link from "next/link";
import KatalogBarang from "@/components/KatalogBarang";
import { ambilBarangTercache } from "@/lib/data-barang-server";
import { NAMA_TOKO } from "@/lib/toko";

export const metadata = {
  title: "Barang",
  description: `Katalog barang ${NAMA_TOKO}.`,
};

// Server Component membaca data; KatalogBarang (Client) menerima hanya kolom katalog publik lewat props
export default async function HalamanDaftarBarang() {
  const daftarMentah = await ambilBarangTercache();
  const daftar = daftarMentah.map(({ id, kode, nama, kategori, harga, stok, satuan }) => ({
    id,
    kode,
    nama,
    kategori,
    harga,
    stok,
    satuan,
  }));

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Katalog Barang</h1>
        <Link href="/admin/barang" className="text-sm font-semibold text-teal-700 hover:underline">
          Kelola barang (admin) →
        </Link>
      </div>
      <KatalogBarang daftar={daftar} />
    </>
  );
}
