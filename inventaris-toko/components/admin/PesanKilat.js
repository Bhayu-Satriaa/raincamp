"use client";

import { useEffect } from "react";

/**
 * Menampilkan pesan sukses singkat (flash message) dari cookie kilat,
 * lalu segera menghapus cookie tersebut setelah dibaca di browser.
 */
export default function PesanKilat({ pesan }) {
  useEffect(() => {
    if (pesan) {
      document.cookie = "kilat=; path=/; max-age=0";
    }
  }, [pesan]);

  if (!pesan) return null;

  return (
    <p role="status" className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800">
      {pesan}
    </p>
  );
}
