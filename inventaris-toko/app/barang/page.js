import HalamanBarang from "@/components/HalamanBarang";

export const metadata = { title: "Barang" };

export default function HalamanDaftarBarang() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-zinc-900">Manajemen Barang</h1>
      <HalamanBarang />
    </>
  );
}
