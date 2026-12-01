import Link from "next/link";
import { Boxes, PackageX, TriangleAlert, Wallet } from "lucide-react";
import KartuStatistik from "@/components/KartuStatistik";
import LabelStok from "@/components/LabelStok";
import { ambilBarangTercache } from "@/lib/data-barang-server";
import { ringkasanStok, statusStok } from "@/lib/barang";
import { formatRupiah } from "@/lib/format";
import { NAMA_TOKO } from "@/lib/toko";

// Server Component async: data dibaca langsung di server, lalu di-cache ("use cache" di ambilBarangTercache).
export const metadata = {
  description: `Ringkasan persediaan ${NAMA_TOKO}: nilai persediaan, stok menipis, dan stok habis.`,
};

export default async function Beranda() {
  const daftarBarang = await ambilBarangTercache();
  const ringkas = ringkasanStok(daftarBarang);
  const perluDiisi = daftarBarang.filter((b) => statusStok(b.stok) !== "tersedia").sort((a, b) => a.stok - b.stok);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Selamat datang di {NAMA_TOKO}</h1>
        <p className="mt-1 text-sm text-zinc-500">Ringkasan persediaan dari data di server.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KartuStatistik label="Jenis barang" nilai={ringkas.jumlahJenis} ikon={Boxes} />
        <KartuStatistik label="Nilai persediaan" nilai={formatRupiah(ringkas.nilaiPersediaan)} ikon={Wallet} />
        <KartuStatistik
          label="Stok menipis"
          nilai={ringkas.menipis}
          ikon={TriangleAlert}
          peringatan={ringkas.menipis > 0}
        />
        <KartuStatistik label="Stok habis" nilai={ringkas.habis} ikon={PackageX} peringatan={ringkas.habis > 0} />
      </div>

      <section aria-labelledby="judul-perlu-diisi">
        <h2 id="judul-perlu-diisi" className="mb-3 text-base font-semibold tracking-tight text-zinc-900">
          Perlu diisi ulang ({perluDiisi.length})
        </h2>
        <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
          {perluDiisi.map((b) => (
            <li key={b.id} className="flex items-center justify-between px-5 py-3.5">
              <Link
                href={`/barang/${b.id}`}
                className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700 hover:underline"
              >
                {b.nama}
              </Link>
              <LabelStok stok={b.stok} />
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/barang"
          className="rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-zinc-800"
        >
          Kelola barang
        </Link>
        <Link
          href="/kasir"
          className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 shadow-2xs transition
              hover:bg-zinc-50"
        >
          Buka kasir
        </Link>
      </div>
    </div>
  );
}
