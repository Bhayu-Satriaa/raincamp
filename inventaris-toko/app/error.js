"use client";

import { useEffect } from "react";

export default function GalatHalaman({ error, retry }) {
  useEffect(() => {
    console.error(error); // di proyek nyata: kirim ke layanan pencatat galat
  }, [error]);

  return (
    <div
      role="alert"
      className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-rose-900 shadow-xs"
    >
      <h1 className="text-lg font-bold tracking-tight">Terjadi kesalahan</h1>
      <p className="text-sm text-rose-800">
        Halaman ini gagal ditampilkan. Coba lagi, atau kembali beberapa saat lagi.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-2xs transition hover:bg-rose-700"
      >
        Coba lagi
      </button>
    </div>
  );
}
