import { NAMA_TOKO } from "@/lib/toko";

export const metadata = { title: "Tentang" };

const TEKNOLOGI = [
  ["Next.js 16", "Kerangka React: routing berbasis folder, render di server"],
  ["React 19", "Membangun antarmuka dari komponen"],
  ["Tailwind CSS 4", "Gaya tampilan dengan class utilitas"],
  ["React Hook Form + Zod", "Form dan validasi data"],
  ["Vitest + Testing Library", "Pengujian otomatis"],
  ["MySQL (mulai Pertemuan 12)", "Penyimpanan data permanen"],
];

// Halaman statis: tanpa data dinamis, dibuat sekali saat build
export default function Tentang() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Tentang {NAMA_TOKO}</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          Aplikasi inventaris dan kasir ini dibangun selama pelatihan persiapan sertifikasi BNSP Junior Programmer.
          Setiap pertemuan menambah satu kemampuan, dari komponen React sampai database MySQL.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Teknologi yang dipakai</caption>
          <thead className="border-b border-zinc-200/80 bg-zinc-50/80 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <tr>
              <th scope="col" className="px-5 py-3">
                Teknologi
              </th>
              <th scope="col" className="px-5 py-3">
                Kegunaan
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/70">
            {TEKNOLOGI.map(([nama, guna]) => (
              <tr key={nama} className="transition-colors hover:bg-zinc-50/60">
                <td className="px-5 py-3.5 font-medium text-zinc-900">{nama}</td>
                <td className="px-5 py-3.5 text-zinc-600">{guna}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
