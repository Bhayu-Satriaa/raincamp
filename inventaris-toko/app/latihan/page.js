"use client";

import Penghitung from "@/components/Penghitung";
import FormPembayaran from "@/components/kasir/FormPembayaran";

export default function Latihan() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Latihan State (P05 & P07)</h1>
      <div className="flex flex-wrap gap-4">
        <Penghitung />
        <Penghitung awal={10} langkah={5} />
      </div>
      <FormPembayaran total={58500} nonaktif={false} onBayar={(d) => console.log("bayar", d)} />
    </main>
  );
}
