export default function MemuatDetail() {
  return (
    <div aria-busy="true" className="space-y-4">
      <p className="text-sm text-zinc-500">Memuat detail barang…</p>
      <div className="h-8 w-64 animate-pulse rounded-lg bg-zinc-200/80" />
      <div className="h-48 animate-pulse rounded-2xl bg-zinc-200/80" />
    </div>
  );
}
