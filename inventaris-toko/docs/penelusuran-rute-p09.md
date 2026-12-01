# Dokumentasi Portofolio Pertemuan 9: App Router, Layout, dan Rute Dinamis

- **Proyek:** `inventaris-toko` (`Toko Daeng 24 Jam`)
- **Pengembang:** Bhayu Satria Sugara
- **Unit Kompetensi SKKNI:**
  - `J.620100.019.02` — Menggunakan Library atau Komponen Pre-Existing
  - `J.620100.017.02` — Mengimplementasikan Pemrograman Terstruktur
- **Verifikasi Otomatis:** `npm run test:run` (9 berkas, 145 test lolos) · `npm run lint` (0 error/warning) · `npm run format:cek` (bersih) · `npm run build` (Next.js 16.4.6 Turbopack + Cache Components lolos)

---

## 1. Struktur Folder `app/` & Pembagian Server vs Client Component

```text
inventaris-toko/app/
├── layout.js                 ← RootLayout (Server): Navbar, <main>, Footer, & template metadata
├── page.js                   ← Beranda / (Server): 4 KartuStatistik + Perlu diisi ulang (5)
├── error.js                  ← Batas Galat ("use client"): GalatHalaman({ error, retry })
├── not-found.js              ← 404 Global (Server): URL tidak cocok rute mana pun
├── barang/
│   ├── page.js               ← /barang (Server): merender HalamanBarang (Client)
│   └── [id]/
│       ├── page.js           ← /barang/[id] (Async Server): generateStaticParams, generateMetadata, DetailBarang
│       ├── loading.js        ← Suspense fallback (Server): skeleton aria-busy="true"
│       └── not-found.js      ← ID barang tidak ditemukan (Server): dipicu oleh notFound()
├── kasir/
│   └── page.js               ← /kasir (Server): merender HalamanKasir (Client)
└── tentang/
    └── page.js               ← /tentang (Server): profil aplikasi & tabel 6 teknologi
```

| Kategori                                                     | Daftar Berkas / Komponen                                                                                                                                                                  |
| :----------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Server Component** _(bawaan, JS tidak dikirim ke browser)_ | `app/layout.js`, semua `page.js`, semua `not-found.js`, `loading.js`, `Navbar`, `Footer`, `KartuStatistik`, `LabelStok`, `TabelData` _(saat diimpor langsung oleh Server Component)_      |
| **Client Component** _(`"use client"` di daun / interaktif)_ | `app/error.js`, `components/NavLink.js` (`usePathname`), `components/TombolKembali.js` (`useRouter`), serta pohon interaktif `HalamanBarang`/`ManajemenBarang` dan `HalamanKasir`/`Kasir` |

---

## 2. Tabel C2 — Menelusuri URL sampai Berkas yang Dirender

| URL           |            Status            | Judul Tab Browser                            | Hirarki Berkas (Luar $\rightarrow$ Dalam)                                                                                                                                                                                       | Menu Aktif (`aria-current="page"`) |
| :------------ | :--------------------------: | :------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------- |
| `/`           |            `200`             | `Inventaris Toko Daeng 24 Jam`               | `app/layout.js` (Server) $\rightarrow$ `Navbar` (Server) + `NavLink` (Client) $\rightarrow$ `app/page.js` (Server) $\rightarrow$ `KartuStatistik` & `LabelStok` (Server)                                                        | `Beranda`                          |
| `/barang`     |            `200`             | `Barang (12) · Toko Daeng 24 Jam`            | `app/layout.js` (Server) $\rightarrow$ `app/barang/page.js` (Server) $\rightarrow$ `HalamanBarang` (Client) $\rightarrow$ `ManajemenBarang` (Client)                                                                            | `Barang`                           |
| `/barang/12`  |            `200`             | `Sabun Cuci Piring · Toko Daeng 24 Jam`      | `app/layout.js` (Server) $\rightarrow$ `app/error.js` (Client) $\rightarrow$ `app/barang/[id]/loading.js` (Suspense) $\rightarrow$ `app/barang/[id]/page.js` (Async Server, `id = "12"`) $\rightarrow$ `TombolKembali` (Client) | `Barang`                           |
| `/barang/007` |            `200`             | `Air Mineral 600 ml · Toko Daeng 24 Jam`     | Sama seperti `/barang/12` dengan `params.id = "007"` (`Number("007") === 7`)                                                                                                                                                    | `Barang`                           |
| `/kasir`      |            `200`             | `Kasir · Toko Daeng 24 Jam`                  | `app/layout.js` (Server) $\rightarrow$ `app/kasir/page.js` (Server) $\rightarrow$ `HalamanKasir` (Client) $\rightarrow$ `KeranjangProvider` & `Kasir` (Client)                                                                  | `Kasir`                            |
| `/tentang`    |            `200`             | `Tentang · Toko Daeng 24 Jam`                | `app/layout.js` (Server) $\rightarrow$ `app/tentang/page.js` (Server)                                                                                                                                                           | `Tentang`                          |
| `/barang/99`  | `200` _(streamed `noindex`)_ | `Barang tidak ditemukan · Toko Daeng 24 Jam` | `app/layout.js` $\rightarrow$ `app/error.js` $\rightarrow$ `app/barang/[id]/page.js` memanggil `notFound()` $\rightarrow$ `app/barang/[id]/not-found.js` (Server)                                                               | `Barang`                           |
| `/kasirr`     |            `404`             | `Inventaris Toko Daeng 24 Jam`               | `app/layout.js` (Server) $\rightarrow$ `app/not-found.js` (Server)                                                                                                                                                              | _(tidak ada)_                      |

> **Catatan Diskusi C2:** `console.log` di dalam `app/barang/[id]/page.js` muncul di **terminal Node.js** karena komponen halaman tersebut adalah _Server Component_ yang dieksekusi di server, sedangkan `console.log` di `NavLink.js` muncul di **Console browser** (dan saat SSR awal) karena `NavLink` memiliki direktif `"use client"` untuk membaca `usePathname()` di peramban.

---

## 3. Tabel C3 — Evaluasi Penempatan Direktif `"use client"`

| Berkas                                                                | Skenario                                                       | Analisis & Tindakan Tepat                                                                                                                       |
| :-------------------------------------------------------------------- | :------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- |
| `components/Footer.js` diberi `"use client"`                          | Tidak memiliki state, efek, maupun event handler               | **Tidak perlu (hapus):** Meski tidak error, kode JavaScript `Footer` jadi ikut dikirim ke browser secara percuma.                               |
| `components/Navbar.js` memanggil `usePathname()` tanpa `"use client"` | Menggunakan hook di _Server Component_                         | **Galat:** Pisahkan tautan menu ke komponen daun `NavLink.js` ber-`"use client"`, biarkan `Navbar.js` tetap _Server Component_.                 |
| `app/barang/page.js` diberi `"use client"`                            | Hanya membungkus `<HalamanBarang />` dan mengekspor `metadata` | **Salah (hapus):** `metadata` hanya boleh diekspor dari _Server Component_; komponen Server boleh merender _Client Component_ secara langsung.  |
| `components/TombolKembali.js` tanpa `"use client"`                    | Memakai `useRouter()` dan `onClick`                            | **Kurang (wajib tambah `"use client"`):** Hook navigasi dan event handler klik hanya tersedia di _Client Component_.                            |
| `app/error.js` tanpa `"use client"`                                   | Error boundary segmen App Router                               | **Kurang (wajib tambah `"use client"`):** Error boundary React harus mampu menangkap error di klien dan menjalankan fungsi pemulihan `retry()`. |
