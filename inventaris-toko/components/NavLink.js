"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Tautan menu yang tahu dirinya aktif. Perlu "use client" karena usePathname
 * membaca URL di browser. Komponen lain di Navbar tetap Server Component.
 */
export default function NavLink({ href, children }) {
  const pathname = usePathname();
  // "/barang" aktif di /barang dan /barang/12, tetapi "/kasir" TIDAK aktif di /kasirr
  const aktif = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      aria-current={aktif ? "page" : undefined}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
        aktif ? "bg-zinc-900 text-white shadow-xs" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
      }`}
    >
      {children}
    </Link>
  );
}
