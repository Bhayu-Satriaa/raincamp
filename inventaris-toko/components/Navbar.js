import { Suspense } from "react";
import Link from "next/link";
import { Store } from "lucide-react";
import { MENU } from "@/lib/toko";
import NavLink from "./NavLink";

const KELAS_TAUTAN_POLOS =
  "rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950";

/** Daftar menu dengan komponen tautan yang bisa diganti. */
function DaftarMenu({ Tautan }) {
  return (
    <ul className="flex items-center gap-1.5 text-sm">
      {MENU.map((m) => (
        <li key={m.href}>
          <Tautan href={m.href}>{m.label}</Tautan>
        </li>
      ))}
    </ul>
  );
}

/** Tautan biasa tanpa penanda aktif (Server Component), dipakai selama URL belum diketahui. */
function TautanPolos({ href, children }) {
  return (
    <Link href={href} className={KELAS_TAUTAN_POLOS}>
      {children}
    </Link>
  );
}

// Server Component. NavLink membaca URL (usePathname); di rute yang URL-nya baru diketahui saat
// permintaan (misalnya /admin/barang/[id]/edit), Cache Components mewajibkan Suspense di sekitarnya.
export default function Navbar({ namaToko }) {
  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5" aria-label="Menu utama">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-zinc-900 transition hover:opacity-80"
        >
          <Store className="h-5 w-5" aria-hidden="true" /> {namaToko}
        </Link>
        <Suspense fallback={<DaftarMenu Tautan={TautanPolos} />}>
          <DaftarMenu Tautan={NavLink} />
        </Suspense>
      </nav>
    </header>
  );
}
