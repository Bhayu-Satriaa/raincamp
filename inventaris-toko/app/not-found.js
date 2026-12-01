import Link from "next/link";

// Untuk URL yang tidak cocok dengan rute mana pun, misalnya /kasirr
export default function HalamanTidakAda() {
  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200/80 bg-white py-14 text-center shadow-xs">
      <p className="font-mono text-5xl font-bold tracking-tight text-zinc-300">404</p>
      <h1 className="text-xl font-bold tracking-tight text-zinc-900">Halaman tidak ditemukan</h1>
      <p className="text-sm text-zinc-500">Alamat yang Anda tuju tidak tersedia di aplikasi ini.</p>
      <Link
        href="/"
        className="inline-block pt-1 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700 hover:underline"
      >
        Kembali ke beranda
      </Link>
    </div>
  );
}
