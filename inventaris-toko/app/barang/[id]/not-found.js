import Link from "next/link";
import { PackageX } from "lucide-react";

export default function BarangTidakDitemukan() {
  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200/80 bg-white p-10 text-center shadow-xs">
      <PackageX className="mx-auto text-zinc-400" size={40} aria-hidden="true" />
      <h1 className="text-xl font-bold tracking-tight text-zinc-900">Barang tidak ditemukan</h1>
      <p className="text-sm text-zinc-500">Barang dengan nomor tersebut tidak ada atau sudah dihapus.</p>
      <Link
        href="/barang"
        className="inline-block pt-1 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700 hover:underline"
      >
        Lihat semua barang
      </Link>
    </div>
  );
}
