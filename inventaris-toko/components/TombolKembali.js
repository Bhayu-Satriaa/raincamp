"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

/** Kembali ke halaman sebelumnya di riwayat browser (useRouter hanya bisa di Client Component). */
export default function TombolKembali() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
    >
      <ArrowLeft size={16} aria-hidden="true" /> Kembali
    </button>
  );
}
