import { Store } from "lucide-react";
import { MENU } from "@/lib/toko";
import NavLink from "./NavLink";
import Link from "next/link";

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
        <ul className="flex items-center gap-1.5 text-sm">
          {MENU.map((m) => (
            <li key={m.href}>
              <NavLink href={m.href}>{m.label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
