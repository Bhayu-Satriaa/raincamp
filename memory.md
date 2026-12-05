# Project Memory: Raincamp (Next.js 16+, Tailwind CSS, & MySQL 8.0)

Dokumen memori ini mencatat profil pengembang, arsitektur proyek, riwayat pengerjaan, dan preferensi teknis untuk referensi sesi berikutnya.

---

## 1. Profil Pengembang
* **Nama:** Bhayu Satria Sugara
* **Peran:** Junior Programmer
* **Pendidikan:** D4 Teknik Rekayasa Perangkat Lunak (Politeknik Pertanian Negeri Samarinda), Alumni SMK Negeri 7 Samarinda (2025)
* **Email:** bhayuusatriaa@gmail.com
* **GitHub:** [https://github.com/Bhayu-Satriaa/raincamp](https://github.com/Bhayu-Satriaa/raincamp)
* **Latar Belakang Keahlian:** Berpengalaman dengan sintaks PHP dan framework Laravel. Sedang mendalami ekosistem JavaScript modern (React 19, Next.js 16 App Router, Tailwind CSS, dan integrasi MySQL 8.0).
* **Preferensi Gaya Pengerjaan:**
  * **Default — Guided Hands-on Coding:** Asisten memandu langkah demi langkah (memberi tahu file apa yang harus dibuat, bagian mana yang perlu diubah/diisi, serta konsepnya) dan menunggu peserta mempraktikkan serta mengonfirmasi hasilnya sebelum lanjut ke praktik berikutnya.
  * **Mode Eksekusi Otonom (bila diminta):** Ketika peserta meminta eksekusi langsung (mis. *"kamu eksekusi..."* atau *"lanjutkan sampai modul selesai"*), asisten menuntaskan seluruh rangkaian modul secara mandiri dari awal sampai akhir (kode/SQL, verifikasi CLI/DB, unit test, `next build`, bukti portofolio, update `memory.md`, hingga *commit & push* ke `origin main`).

---

## 2. Jembatan Konsep (Mental Model: Laravel vs Next.js)
* **Routing:** Bukan di `routes/web.php`, melainkan berbasis struktur folder (*App Router* di folder `app/`).
* **Halaman Web:** Didefinisikan lewat fungsi komponen yang diekspor sebagai `export default` di dalam file `page.js`.
* **JSX vs Blade:** 
  * Atribut `class` menjadi `className`.
  * Atribut `for` pada `<label>` menjadi `htmlFor` (karena `for` adalah keyword JavaScript).
  * Kurung kurawal `{}` dipakai untuk menyisipkan nilai JavaScript asli (angka, boolean, variabel, fungsi) seperti halnya `{{ $variabel }}` di Blade.
* **Arsitektur Aplikasi (MVC vs Component-Based & Fullstack Hybrid):**
  * Di Laravel, kode dipisah berdasarkan peran teknis (Model di `app/Models`, View di `resources/views`, Controller di `app/Http/Controllers`).
  * Di Next.js, pendekatan yang dipakai adalah *Co-location* (arsitektur komponen): Tampilan (JSX), gaya (Tailwind), dan interaksi dibungkus dalam komponen mandiri yang bisa dipakai ulang.
  * *Server Component* (default) berjalan di Node.js server (mengambil data langsung mirip Controller + Model), sedangkan *Client Component* (`'use client'`) menangani interaksi pengguna di peramban.
* **ES Module (`export` vs `import`):**
  * Setiap file JS adalah modul terisolasi (*private*).
  * `export`: Memberi izin/memajang fungsi/data ke etalase publik agar bisa dipinjam oleh file lain.
  * `import`: Mengambil barang yang diekspor dari file sumber. Tanpa `export`, modul target akan menghasilkan error `... doesn't exist in target module`.
* **Path Alias (`@/`) vs Jalur Relatif (`../`):**
  * `@/` adalah shortcut menuju akar proyek (`raincamp/`), dibaca oleh compiler Next.js dari `jsconfig.json` untuk mencegah *relative path hell*.
  * Ketika file dijalankan langsung via Node.js terminal (`node ...`), gunakan jalur relatif (`../lib/...`) karena Node.js murni tidak membaca alias Next.js.
* **Konvensi Pemisahan Folder:**
  * `data/`: Khusus data mentah (*raw data* seperti JSON/CSV) tanpa logika komputasi.
  * `lib/`: Kumpulan pustaka fungsi, helper, dan logika utilitas murni (*pure & reusable code*).
  * `public/`: Aset statis non-kode yang disajikan langsung ke browser (gambar, video, font).
* **Next.js 16 Turbopack & Partial Prerendering (PPR):**
  * Proyek mengaktifkan `cacheComponents: true` dan `partialPrefetching: true`.
  * Komponen halaman yang membaca `searchParams` (runtime data) tidak kompatibel dengan `export const dynamic = "force-dynamic"`.
  * Solusi modern: Bungkus komponen pengakses `searchParams` di dalam boundary `<Suspense fallback={...}>` sehingga *shell* halaman tetap ter-prerender statis (`◐ Partial Prerender`) sementara bagian tabel di-*stream* secara dinamis.
* **Jembatan Database (Laravel Migration/Eloquent vs SQL Murni MySQL 8.0):**
  * Pola `DROP DATABASE IF EXISTS ...; CREATE DATABASE ... CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;` di pembuka `.sql` setara dengan `php artisan migrate:fresh --seed` untuk pengembangan lokal yang idempoten.
  * Di MySQL 8.0 (`InnoDB`), tabel induk wajib dibuat sebelum tabel anak (`ERROR 1824`) dan tipe kolom *foreign key* wajib identik dengan *primary key* rujukan (`INT UNSIGNED` $\leftrightarrow$ `INT UNSIGNED`, jika berbeda memicu `ERROR 3780`).
  * Nilai uang selalu memakai `DECIMAL(12,2)` (bukan `FLOAT`/`DOUBLE`); perlu diingat pada Pertemuan 14 bahwa driver Node.js `mysql2` mengembalikan kolom `DECIMAL` sebagai `string` (`"5000.00"`) secara bawaan agar tidak kehilangan ketelitian.
  * Lokasi binary MySQL Laragon lokal: `D:\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe` & `mysqldump.exe` (user `root` tanpa kata sandi di lokal).

---

## 3. Struktur Rute & Halaman yang Telah Dibuat

| Rute URL | File Sumber | Deskripsi & Fitur Utama |
| :--- | :--- | :--- |
| `/` | `app/page.js` | Halaman landing bawaan Next.js. |
| `/daftar` | `app/daftar/page.js` | **Modul A2 & A3 (P1)**: Form pendaftaran pelatihan bergaya Tailwind dengan reusable class (`kelasLabel`, `kelasInput`) dan efek focus ring. |
| `/produk-mini` | `app/produk-mini/page.js` | **Modul A4 & A5 (P1)**: Katalog TokoKita dengan navbar Flexbox, grid kartu responsif (1 kolom di HP $\rightarrow$ 2 kolom di tablet $\rightarrow$ 3 kolom di desktop), Dark Mode, serta ikon paus DeepSeek di atas teks DeepSeek pada setiap kartu. |
| `/cv` | `app/cv/page.js` | **Modul B1 (P1)**: Curriculum Vitae semantik lengkap (`<header>`, `<nav>`, `<figure>`, `<table>`, `<ul>` nested, `<article>`, `<video>`, `<form>` grid 2-kolom, `<footer>`). Mendukung mode gelap (*Dark Mode*). |
| `/landing` | `app/landing/page.js` | **Modul B2 (P1)**: Landing page produk KasirKu (Header, Hero section responsif, 3 Kartu Fitur, Paket Harga, dan Footer). |
| `/format` | `app/format/page.js` | **Modul A2 & A5 (P2)**: Uji coba pustaka format (`formatRupiah`, `formatTanggal`, `singkat`) dan render data JSON dari `data/barang.json`. |
| `/mahasiswa` | `app/mahasiswa/page.js` | **Modul B (P2 - Sprint)**: Dashboard analitik 20 mahasiswa (4 kartu statistik responsif, 3 panel analitik: Top 3, Distribusi Huruf, Rata-rata per Prodi, serta tabel nilai dengan status kelulusan visual & filter URL `?prodi=...` berbasis Next.js 16 Partial Prerendering). |
| `/evaluasi` | `app/evaluasi/page.js` | **Modul C3 (P2 - Evaluasi)**: Visualisasi web interaktif 11 soal tebak output JavaScript modern lengkap dengan kode sumber, badge output, dan penjelasan konsep. |
| `/produk-api` | `app/produk-api/page.js` | **Modul B2 (P3 - Sprint)**: Katalog produk live dari DummyJSON (Server Component async, form pencarian `?q=`, skeleton loading `loading.js`, konversi kurs IDR 16.000, penanda stok merah, format waktu `dayjs` Indonesia, serta penanganan 3 keadaan UI: Berhasil, Kosong, Gagal `role="alert"`). |

---

## 4. Struktur Modul & Referensi Pelatihan (`modul/`)

Struktur modul pelatihan sertifikasi Junior Programmer telah dikelompokkan rapi per pertemuan:

* **`modul/P01/` — Pertemuan 1: Next.js, JSX, HTML Semantik, dan Tailwind**
  * **Unit SKKNI:** `J.620100.010.01` (Menggunakan Spesifikasi Bahasa Pemrograman) & `J.620100.019.02` (Menerapkan Perintah Eksekusi Bahasa Pemrograman Berbasis Teks, Grafik, dan Multimedia).
  * **File:** `2-praktik.pdf` (Kuis Diagnostik & Panduan Praktik Form/Katalog/CV) dan `3-slide.pdf` (Slide presentasi).
* **`modul/P02/` — Pertemuan 2: JavaScript Modern untuk React**
  * **Unit SKKNI:** `J.620100.004.02` (Menggunakan Library atau Komponen Pre-Existing), `J.620100.014.01` (Menerapkan Kode Program), dan `J.620100.017.02` (Mengimplementasikan Struktur Data).
  * **File:** `1-materi.pdf` (Konsep ES6+, modularisasi, method array, immutability), `2-praktik.docx` & `2-praktik.pdf` (Panduan praktik library nilai, hitung, & dashboard mahasiswa), serta `3-slide.pdf` (Slide presentasi).
* **`modul/P03/` — Pertemuan 3: Algoritma, Async, dan Debugging**
  * **Unit SKKNI:** `J.620100.022.02` (Mengimplementasikan Algoritma Pemrograman), `J.620100.004.02` (Menggunakan Library atau Komponen Pre-Existing), dan `J.620100.025.02` (Melakukan Debugging).
  * **File:** `1-materi.pdf` (Konsep Algoritma, Searching & Sorting + Big-O, Async/Await fetch, Dayjs, Debugging), `2-praktik.pdf` (Panduan praktik B1 pustaka algoritma, B2 halaman produk-api, Sesi 4 debugging bug.mjs), dan `3-slide.pdf` (Slide presentasi).
* **`modul/P04/` — Pertemuan 4: Komponen, Props, dan Rendering (Proyek Inventaris Toko)**
  * **Unit SKKNI:** `J.620100.010.01` (Menerapkan Perintah Eksekusi Bahasa Pemrograman Berbasis Teks, Grafik, dan Multimedia) & `J.620100.019.02` (Menggunakan Library atau Komponen Pre-Existing).
  * **File:** `1-materi.pdf` (Cara kerja React, komponen, props, children, dekomposisi hierarki), `2-praktik.pdf` (Panduan proyek baru inventaris-toko, Tombol, KartuBarang, LabelStok, Navbar, Footer, TabelData, Bagian, KartuStatistik, Kuis C4), serta `3-slide.pdf` (Slide presentasi 26 slide).
* **`modul/P05/` — Pertemuan 5: State, Event, Controlled Form, dan Lifting State Up**
  * **Unit SKKNI:** `J.620100.017.02` (Mengimplementasikan Pemrograman Terstruktur) & `J.620100.014.01` (Menerapkan Metode dan Praktik Penggunaan Kembali / Reusable Subrutin).
  * **File:** `1-materi.pdf` (`useState`, `"use client"`, event handler, snapshot vs updater, immutability, controlled form, validasi regex, lifting state up, React DevTools), `2-praktik.pdf` (Praktik terpandu A1–A5, Sprint B manajemen barang di memori, 6 skenario uji C3, kuis C4), serta `3-slide.pdf` (Slide presentasi).
* **`modul/P06/` — Pertemuan 6: Effects, Custom Hooks, & Daftar Barang Interaktif**
  * **Unit SKKNI:** `J.620100.014.01` (Menerapkan Metode dan Praktik Penggunaan Kembali / Reusable Subrutin) & `J.620100.019.02` (Menggunakan Library atau Komponen Pre-Existing).
  * **File:** `1-materi.pdf` (`useEffect`, dependency array, cleanup, fetch di klien, `useFetch`, `useLocalStorage`, `useDebounce`, fungsi murni `terapkanKueri`, nilai turunan), `2-praktik-gambar.pdf` (Persiapan JSON, Praktik A1–A4, Sprint B daftar barang interaktif, evaluasi C1–C6), serta `3-slide.pdf` (Slide presentasi 21 slide).
* **`modul/P07/` — Pertemuan 7: State Lanjut (`useReducer`, `Context`), React Hook Form, Zod, & Modul Kasir**
  * **Unit SKKNI:** `J.620100.017.02` (Mengimplementasikan Pemrograman Terstruktur) & `J.620100.019.02` (Menggunakan Library atau Komponen Pre-Existing).
  * **File:** `1-materi.pdf` (`useReducer`, Context + `useMemo` + `useCallback`, React Hook Form + Zod, `useWatch`), `2-praktik-gambar-v2.pdf` (Persiapan package, Praktik A1–A4, Sprint B Modul Kasir `/kasir`, 12 skenario uji, evaluasi C1–C5), serta `3-slide.pdf` (Slide presentasi).
* **`modul/P08/` — Pertemuan 8: Unit Testing (Vitest & React Testing Library), Debugging, ESLint, Prettier, & JSDoc**
  * **Unit SKKNI:** `J.620100.033.02` (Melaksanakan Pengujian Unit Program), `J.620100.023.02` (Membuat Dokumen Kode Program), dan `J.620100.025.02` (Melakukan Debugging).
  * **File:** `1-materi.pdf` (Konsep skenario uji Normal/Batas/Salah/Regresi, Tabel Skenario Uji Asesor, Setup Vitest + jsdom + Oxc JSX, `it.each`, React Testing Library + `user-event`, `renderHook` + fake timers, Debugging pesan test & bug nyata `Keranjang.js`, Coverage `v8`, ESLint `eslint-plugin-jsdoc`, Prettier, dan JSDoc), `2-praktik.pdf` (Panduan praktik A1–A5, Sprint B 130+ test & berburu 5 bug `berbug.js`, kunci lengkap, evaluasi C1–C7), serta `3-slide.pdf` (Slide presentasi).
* **`modul/P09/` — Pertemuan 9: App Router, Layout, dan Rute Dinamis**
  * **Unit SKKNI:** `J.620100.019.02` (Menggunakan Library atau Komponen Pre-Existing) & `J.620100.017.02` (Menggunakan Library atau Komponen Pre-Existing / Mengimplementasikan Pemrograman Terstruktur).
  * **File:** `1-materi.pdf` (Keunggulan Next.js vs React murni, struktur `app/`, `layout.js` & template `metadata`, rute dinamis `[id]` + `await params` + `generateStaticParams` dengan Cache Components, `Link` / `useRouter` / `usePathname`, batas Server vs Client Component di daun `NavLink`, `loading.js`, `error.js` dengan `retry`, `not-found.js`, serta batas data server vs `localStorage`), `2-praktik.pdf` (Panduan praktik A1–A4, Sprint B 5 halaman dengan layout bersama, 14 test baru, evaluasi C1–C6), serta `3-slide.pdf` (Slide presentasi 18 slide).
* **`modul/P10/` — Pertemuan 10: Data di Server dan Route Handler**
  * **Unit SKKNI:** `J.620100.019.02` (Menggunakan Library atau Komponen Pre-Existing).
  * **File:** `1-materi.pdf` (Satu sumber data server `data/barang.json`, Server Component async, `"use cache"` + `cacheTag` + `cacheLife` + `revalidateTag`, `generateMetadata` + `openGraph`, `app/icon.svg`, `next/image`, `next/font/local`, Route Handler `GET`/`POST`/`PUT`/`DELETE`, kode status HTTP `200`/`201`/`204`/`400`/`404`/`405`/`409`, keamanan harga transaksi server, `panggilApi`, dan pengujian Route Handler di lingkungan Node), `2-praktik-gambar-v3.pdf` (Persiapan `data:reset` & aset, Praktik A1–A4, Sprint B API barang & transaksi + 16 skenario `curl`, kunci lengkap, evaluasi C1–C5), serta `3-slide.pdf` (Slide presentasi 18 slide).
* **`modul/P11/` — Pertemuan 11: Server Actions, Validasi Server, dan Rute Terproteksi**
  * **Unit SKKNI:** `J.620100.019.02` (Menggunakan Library atau Komponen Pre-Existing) & `J.620100.017.02` (Mengimplementasikan Pemrograman Terstruktur).
  * **File:** `1-materi.pdf` (Pemisahan publik vs `/admin`, Server Action `"use server"`, `useActionState` & `useFormStatus`, bug `<select defaultValue>` di React 19 & solusi `key={isian.kategori}`, `updateTag` vs `revalidatePath` vs `revalidateTag`, login cookie sesi JWT HS256 `jose` + `server-only` + `timingSafeEqual`, jebakan tanda `#` di `.env.local`, `proxy.js` pengganti `middleware.js` di Next.js 16, pertahanan berlapis 3 lapis, Suspense Cache Components untuk `cookies()` dan `usePathname()`, katalog publik hanya-baca, serta review keamanan dasar), `2-praktik-gambar-v4.pdf` (Persiapan `jose` & `server-only`, Praktik A1–A4, Sprint B 14 skenario uji + Tantangan rate limit & flash message, kunci lengkap, evaluasi C1–C5), serta `3-slide.pdf` (Slide presentasi 18 slide).
* **`modul/P12/` — Pertemuan 12: MySQL dan SQL Dasar**
  * **Unit SKKNI:** `J.620100.020.02` (Menggunakan SQL).
  * **File:** `1-materi.pdf` (Alasan migrasi JSON ke database relasional, tabel/PK/FK/surrogate key, pemilihan tipe data MySQL `DECIMAL`/`VARCHAR`/`INT UNSIGNED`/`ENUM`, ERD notasi *crow's foot* 5 tabel, normalisasi praktis 1NF–3NF & pengecualian harga historis struk, DDL/DML aman dengan `SQL_SAFE_UPDATES`, galeri galat constraint MySQL 8 vs MariaDB, terjemahan kalimat ke `SELECT`, serta ekspor/impor `mysqldump`), `2-praktik.pdf` (Praktik terpandu A1–A4, Proyek B 5 tabel + 62 baris data contoh + 13 langkah uji + Tantangan `pemasok` & `CHECK subtotal`, kunci lengkap `inventaris.sql` / `latihan-ddl-dml.sql` / `cek-inventaris.sql` / `query-dasar.sql` Q1–Q12, serta evaluasi C1–C6), dan `3-slide.pdf` (Slide presentasi 19 slide).
* **`modul/P13/` — Pertemuan 13: SQL Lanjutan (Laporan, JOIN, Subquery, VIEW, Index, & Transaksi Database)**
  * **Unit SKKNI:** `J.620100.020.02` (Menggunakan SQL).
  * **File:** `1-materi.docx` (Penyaringan `BETWEEN`/`IN`/`LIKE`, pagination `LIMIT ... OFFSET`, agregasi, urutan kerja `FROM`–`WHERE`–`GROUP BY`–`HAVING`, `INNER JOIN` vs `LEFT JOIN` & anti-join, subquery skalar/`NOT EXISTS`/berkorelasi & jebakan `NOT IN` + `NULL`, `VIEW`, `INDEX` & `EXPLAIN`, transaksi `START TRANSACTION`/`COMMIT`/`ROLLBACK` & penjaga `ROW_COUNT()`, 10 kasus debugging, serta pemetaan query ke halaman P15–P16) dan `2-praktik (1).docx` (Praktik terpandu A1–A5, Proyek B 20 query `laporan.sql` + Tantangan `L21`–`L22` & index `L13`, kunci lengkap `laporan.sql` / `objek.sql` / `transaksi-penjualan.sql` / `debug-query.sql` / `soal-asesmen.sql`, serta evaluasi C1–C7).
* **`modul/P14/` — Pertemuan 14: Menerapkan Akses Basis Data (Next.js 16 + `mysql2/promise`)**
  * **Unit SKKNI:** `J.620100.021.02` (Menerapkan Akses Basis Data).
  * **File:** `1-materi.docx` (Alur browser $\rightarrow$ Next.js $\rightarrow$ MySQL, singleton connection pool `lib/db.js` dengan `server-only` + `globalThis` + `decimalNumbers: true`, pengguna khusus `toko_app` *least privilege*, jebakan `#` di `.env.local`, SQL injection vs prepared statement `pool.execute(sql, [nilai])`, `insertId` & `affectedRows`, cache `"use cache"` + `ambilBarangTercacheById`, isolasi database test `inventaris_toko_test` via `.env.test.local`, serta debugging 10 galat koneksi/query) dan `2-praktik (1).docx` (Praktik terpandu A1–A4, Proyek B daftar/detail/tambah/ubah/hapus dari MySQL + 15 langkah uji + Tantangan filter SQL `LIKE ?` & `ambilBarangByKode`, kunci lengkap, evaluasi C1–C6).

---

## 5. Implementasi Pertemuan 2: JavaScript Modern, ES6+, & Manipulasi Data
* **Panduan Sumber:** `modul/P02/2-praktik.pdf` & `modul/P02/2-praktik.docx`.
* **Data Mentah (`data/`):**
  * `data/barang.json`: Data mentah JSON berisi 3 barang pertama dari `lib/barang.js` (validasi kutip ganda, no trailing comma).
* **Modul Library (`lib/`):**
  * `lib/format.js`: Pustaka helper format mata uang IDR (`Intl.NumberFormat`), tanggal lokal Indonesia (`Date.toLocaleDateString`), dan pemotong string teks (`singkat` dengan elipsis).
  * `lib/barang.js`: Master data array of objects barang dummy (id, nama, kategori, harga, stok).
  * `lib/nilai.js`: Master data 20 mahasiswa (`daftarMahasiswa`) dan konstanta `BOBOT = { tugas: 0.3, uts: 0.3, uas: 0.4 }`.
  * `lib/hitung.js`: Pustaka 14 fungsi komputasi murni (*pure & immutable*): `nilaiAkhir`, `hurufMutu`, `lulus`, `lengkapiNilai`, `jumlah`, `rataRata`, `tertinggi`, `terendah`, `ambilKolom`, `cariNim`, `filterProdi`, `urutkan`, `peringkat`, `distribusiHuruf`, dan `statistik`.
* **Latihan Terminal Node.js (`latihan/`):**
  * `latihan/dasar.mjs`: Variabel (`const` vs `let`), ternary operator, arrow function, loop `for...of`, serta perbedaan krusial `||` (falsy check) vs `??` (nullish check).
  * `latihan/array.mjs`: Method array modern (`.map()`, `.filter()`, `.find()`, `.some()`, `.reduce()`, `.sort()`).
  * `latihan/salin.mjs`: Destructuring array & object, default value, rest parameter, serta operasi copy immutable (`[...daftar]`).
  * `latihan/uji-hitung.mjs`: Pengujian pustaka `lib/hitung.js` terhadap data 20 mahasiswa di `lib/nilai.js`, 100% presisi sesuai kunci modul:
    * Rata-rata kelas: `74.14`, Tertinggi: `95.2`, Terendah: `44.5`, Lulus: `14 (70%)`.
    * Peringkat 3 Teratas: Maya Anggraini (95.2), Citra Dewi (92), Joko Susilo (89.3).
    * Distribusi Huruf: `{ A: 5, B: 5, C: 4, D: 5, E: 1 }`.
    * Rata-rata per Prodi: Informatika `69.05`, Sistem Informasi `80.38`.
  * `latihan/tebak-output.mjs`: Script pengujian 11 soal evaluasi tebak output konsep ES6+ (C3).
  * `latihan/tambahan.js`: Script latihan 4 topik diagnostik (C4: typeof data, FizzBuzz 1–30, concise arrow functions, dan template literal mapping).

---

## 6. Implementasi Pertemuan 3: Algoritma, Async, Fetch, & Web API
* **Panduan Sumber:** `modul/P03/1-materi.pdf`, `modul/P03/2-praktik.pdf`, & `modul/P03/3-slide.pdf`.
* **Pustaka Algoritma Murni (`lib/algoritma.js` — Sprint B1):**
  * `linearSearch(arr, target)`: Pencarian sekuensial ($O(n)$) $\rightarrow$ `{ indeks, langkah }`.
  * `binarySearch(arr, target)`: Pencarian biner ($O(\log n)$) $\rightarrow$ `{ indeks, langkah }`.
  * `bubbleSort(arr)`: Pengurutan gelembung ($O(n^2)$) dengan optimasi flag `adaTukar` $\rightarrow$ `{ hasil, perbandingan }`.
  * `selectionSort(arr)`: Pengurutan seleksi ($O(n^2)$) berbasis pencarian elemen minimum `iMin` $\rightarrow$ `{ hasil, perbandingan }`.
  * `insertionSort(arr)`: Pengurutan penyisipan ($O(n^2)$) kartu $\rightarrow$ `{ hasil, perbandingan }`.
  * `urutkanBerdasarkan(daftar, properti, arah)`: Fungsi murni pengurutan objek (*immutable*).
* **Pustaka Data API (`lib/api.js` — Sprint B2):**
  * `ambilProduk(kata = "")`: Panggilan aman (*resilient*) ke DummyJSON dengan handling `encodeURIComponent`, simulasi `tunda(800)` untuk loading, dan selalu mengembalikan `{ data, total, error }`.
* **Diagram Alir Algoritma (`docs/flowchart/`):**
  * `linear-search.mmd`, `binary-search.mmd`, dan `bubble-sort.mmd`.
* **Latihan Terminal Node.js (`latihan/`):**
  * `latihan/async.mjs`: Event Loop (Sync $\rightarrow$ Microtask Promise $\rightarrow$ Macrotask Timer), `cekStok` manual, async/await, try/catch/finally, dan `Promise.all`.
  * `latihan/fetch.mjs`: Pengujian fetch ke DummyJSON, ekstraksi `res.json()`, `console.table`, dan satpam `if (!res.ok)`.
  * `latihan/tanggal.mjs`: Integrasi library eksternal npm `dayjs`, locale Indonesia (`id`), dan kalkulasi tanggal relatif.
  * `latihan/uji-algoritma.mjs`: Pengujian benchmark 5 algoritma, 100% presisi sesuai kunci modul:
    * Bubble Sort `[29, 10, 14, 37, 13]`: `10` perbandingan.
    * Selection Sort: `10` perbandingan.
    * Insertion Sort: `8` perbandingan.
    * Binary Search cari 85: `4` langkah (indeks 10).
    * Linear Search cari 85: `11` langkah (indeks 10).
  * `latihan/bubble-sort/`: Eksperimen mandiri perulangan bubble sort descending dan display proses log.
* **Halaman Web Next.js (`app/produk-api/`):**
  * `page.js`: Server Component async membaca `await searchParams`, form pencarian `?q=`, katalog responsif kurs IDR 16.000, stok merah, format tanggal `dayjs`, serta 3 penanganan keadaan UI (Memuat, Kosong, Gagal dengan `role="alert"`).
  * `loading.js`: Komponen skeleton berdenyut (*pulse skeleton*) 6 kartu abu-abu dengan `aria-busy="true"`.

---

## 7. Implementasi Pertemuan 4: Komponen, Props, dan Proyek Inventaris Toko (SELESAI)
* **Panduan Sumber:** `modul/P04/1-materi.pdf`, `modul/P04/2-praktik.pdf`, & `modul/P04/3-slide.pdf`.
* **Proyek Berkelanjutan (`inventaris-toko/`):**
  * Dibangun sebagai aplikasi Next.js (App Router, Tailwind CSS, ESLint, Lucide React) yang dikerjakan secara berkelanjutan dari P4 hingga P17.
* **Progres Praktik Terpandu Peserta (Hands-on Coding):**
  * **Sesi A1 (Komponen Tombol - `components/Tombol.js`):**
    * Dibuat mandiri dengan 4 varian warna (`utama`, `garis`, `bahaya`, dan modifikasi `netral`).
    * Mempelajari dekonstruksi props (`{ children, varian, ikon: Ikon, ...sisa }`), aturan PascalCase pada pemanggilan komponen JSX, dan rest/spread parameter.
  * **Sesi A2 (Data & Logika Murni):**
    * `lib/data-barang.js`: Master data 12 barang dummy, 4 kategori (`Alat Tulis`, `Makanan`, `Minuman`, `Kebersihan`), dan `BATAS_MENIPIS = 10`.
    * `lib/barang.js`: Fungsi murni komputasi persediaan (`statusStok`, `kelompokkanPerKategori`, `ringkasanStok`).
    * Pemahaman mendalam konsep fungsi array: `.length` (kuantitas baris), `.reduce()` (akumulasi total unit dan valuasi modal), `.filter().length` (pencarian stok habis & menipis).
  * **Sesi A2 (Komponen Barang & Rendering):**
    * `components/LabelStok.js`: Badge status adaptif 3 warna (`habis`, `menipis`, `tersedia`) dengan lookup table `WARNA[status]` dan nested ternary.
    * `components/KartuBarang.js`: Kartu produk berikon `Package`, format Rupiah (`formatRupiah`), efek pudar bersyarat (`opacity-60` saat stok 0), dan pemanggilan komponen anak `<LabelStok stok={stok} />`.
    * Pemahaman tuntas mengenai **Aliran Data Satu Arah (*One-Way Data Flow*)** dari array sumber $\rightarrow$ map $\rightarrow$ KartuBarang $\rightarrow$ LabelStok.
  * **Sesi A3 (Navbar & Footer Semantik):**
    * `components/Navbar.js`: Navigasi atas dengan `Link` ke beranda, ikon `Store`, dan menu anchor internal (`#katalog`, `#tabel`, `#tentang`).
    * `components/Footer.js`: Catatan kaki semantik dengan hak cipta dinamis dan default parameter `tahun = 2026`.
  * **Sesi A4 (Komponen Serbaguna `TabelData.js`):**
    * `components/TabelData.js`: Tabel generik deklaratif berbasis pemetaan kolom (`kolom`), penanganan keadaan kosong (*empty state*), serta render prop `k.tampil ? k.tampil(baris) : baris[k.kunci]`.
  * **Sesi B (Sprint UI Statis Toko Maju Jaya & Modern SaaS Redesign):**
    * `components/KartuStatistik.js`: 4 kartu metrik data (Bento Grid) dengan peringatan bersyarat border amber.
    * `components/Bagian.js`: Wrapper section semantik dengan prop `children`.
    * **Desain UI Modern (Dribbble Inspired)**: Transformasi tampilan dari template kaku ke **Clean Modern SaaS (Linear/Raycast style)**: latar kanvas halus `bg-zinc-50/60`, navbar *sticky glassmorphism* (`backdrop-blur-md`), kartu produk beraksen kontainer ikon indigo dan efek *hover lift* (`hover:-translate-y-0.5 hover:shadow-md`), serta *pill badge* pastel lembut.
    * `app/page.js`: Perakitan katalog penuh Toko Maju Jaya (4 kartu metrik, pengelompokan per kategori bersarang, dan tabel data).
  * **Sesi C (Validasi SKKNI & Evaluasi):**
    * **Target Angka Kunci:** 12 jenis barang, nilai persediaan Rp 2.425.000, 3 stok menipis, 2 stok habis.
    * **Rubrik SKKNI:** Nilai sempurna 100/100 (7 komponen mandiri di `components/`, props/children, rendering daftar stabil, rendering bersyarat, logika murni di `lib/`, pre-existing components & aksesibilitas `aria-hidden`, dan responsif).
    * **Verifikasi Build:** 0 warning / 0 error pada `npm run lint` dan lolos `next build` Turbopack 100% statis.
    * **Pohon Komponen:** Terdokumentasi lengkap dalam diagram alir Mermaid.

---

## 8. Implementasi Pertemuan 5: State, Controlled Form, & Manajemen Barang (SELESAI)
* **Panduan Sumber:** `modul/P05/1-materi.pdf`, `modul/P05/2-praktik.pdf`, & `modul/P05/3-slide.pdf`.
* **Sesi A — Praktik Terpandu (Hands-on Coding di `inventaris-toko/`):**
  * **A1 & A2 (`components/Penghitung.js` & `app/latihan/page.js`):** Eksperimen `useState`, direktif `"use client"`, state independen antar instance, serta perbedaan *snapshot* (`setJumlah(jumlah + 1)`) vs *updater function* (`setJumlah((j) => j + 1)`). *(Dipertahankan sementara sebagai referensi latihan).*
  * **A3 & A4 (`lib/validasi.js`, `latihan/uji-validasi.mjs`, `components/FormBarang.js`):**
    * `lib/validasi.js`: Fungsi murni `validasiBarang(data, daftar, idSedangDiedit)` dan `adaGalat(galat)` untuk 6 kolom (`kode` format `/^[A-Z]{3}-\d{3}$/` & cek ganda, `nama` min 3 karakter, `kategori`, `harga` bulat > 0, `stok` bulat >= 0, `satuan`).
    * `latihan/uji-validasi.mjs`: Uji terminal 4 skenario validasi, 100% sesuai kunci modul.
    * `components/FormBarang.js`: *Controlled form* dengan 1 objek state `isian`, 1 handler `ubah(e)` (`[name]` + auto-uppercase `kode`), `noValidate`, komponen `Kolom`, pesan galat per kolom, serta atribut aksesibilitas `aria-invalid` dan `aria-describedby`.
  * **A5 (`lib/barang.js`):** Penambahan fungsi murni *immutable*: `rapikanBarang`, `tambahBarang`, `ubahBarang`, dan `hapusBarang`.
* **Sesi B — Sprint Manajemen Barang di Memori:**
  * `components/DialogKonfirmasi.js`: Modal konfirmasi hapus (`role="alertdialog"`, `aria-modal="true"`, tombol `Batal` `autoFocus` dan `Ya, hapus`).
  * `components/ManajemenBarang.js`: Induk pengelola state (`daftar`, `diedit`, `akanDihapus`, `pesan`), menghitung 4 `KartuStatistik` sebagai nilai turunan (`ringkasanStok(daftar)`), pola edit dengan `key={diedit?.id ?? "baru"}`, notifikasi status hijau (`role="status"`), dan `TabelData` lengkap dengan `formatRupiah`, `<LabelStok />`, serta kolom Aksi (Edit & Hapus dengan `aria-label`).
  * `app/page.js`: Halaman beranda Server Component merender `<ManajemenBarang barangAwal={daftarBarang} />`.
* **Verifikasi:** `npm run lint` (0 error/warning) dan `npm run build` Turbopack lolos (`/` dan `/latihan` ter-build statis).

---

## 9. Implementasi Pertemuan 6: Effects, Custom Hooks, & Daftar Barang Interaktif (SELESAI)
* **Panduan Sumber:** `modul/P06/1-materi.pdf`, `modul/P06/2-praktik-gambar.pdf`, & `modul/P06/3-slide.pdf`.
* **Persiapan (SELESAI):**
  * `public/data/barang.json`: Dibuat dari 12 item `lib/data-barang.js` dan diverifikasi tampil di `/data/barang.json`.
* **Sesi A — Praktik Terpandu (SELESAI):**
  * **A1 (`components/Jam.js`):** Latihan `useEffect` + `setInterval` & *cleanup* `clearInterval`. Penyesuaian Next.js 16 `cacheComponents: true`: state `waktu` diinisialisasi `null` dan `new Date()` dibaca di dalam `useEffect` agar aman dari *blocking prerender*.
  * **A2 (`hooks/useFetch.js`, `components/HalamanBarang.js`, `app/page.js`):** Fetch JSON di klien dengan `AbortController` + `muatUlang()`. Keadaan *memuat* (skeleton *Slow 4G*), *gagal* (`Server menjawab 404` + tombol *Coba lagi*), dan *berhasil* sudah diuji.
  * **A3 (`hooks/useLocalStorage.js` & `components/ManajemenBarang.js`):** State `daftar` dipersist ke `localStorage` (`"inventaris:barang"`) dengan *lazy initializer*.
  * **A4 (`hooks/useDebounce.js`):** Hook tunda input (`setTimeout` + cleanup `clearTimeout`).
* **Sesi B — Sprint Daftar Barang Interaktif (SELESAI):**
  * `lib/kueri.js`: `PILIHAN_URUT` dan `terapkanKueri` (pencarian, filter kategori, sort immutable, dan paginasi), terverifikasi via `latihan/uji-kueri.mjs`.
  * `components/KontrolDaftar.js`: Input pencarian (`sr-only`), filter kategori, dan dropdown pengurutan.
  * `components/Paginasi.js`: Navigasi halaman (`Sebelumnya`, nomor halaman `aria-current="page"`, `Berikutnya`).
  * `components/ManajemenBarang.js`: Integrasi `useDebounce`, `terapkanKueri`, `useEffect` (`document.title`), `KontrolDaftar`, `Paginasi`, tombol *Kembalikan data awal*, dan penyeragaman kunci `useLocalStorage("inventaris:barang", barangAwal)`.
* **Verifikasi:** `npm run lint` (0 error/warning) dan `npm run build` Next.js 16.4.6 Turbopack lolos (`/` dan `/latihan` ter-build statis).

---

## 10. Implementasi Pertemuan 7: State Lanjut & Modul Kasir (SELESAI)
* **Panduan Sumber:** `modul/P07/1-materi.pdf`, `modul/P07/2-praktik-gambar-v2.pdf`, & `modul/P07/3-slide.pdf`.
* **Persiapan (SELESAI):**
  * Terpasang di `inventaris-toko/package.json`: `react-hook-form` (`^7.92.0`), `zod` (`^4.6.7`), dan `@hookform/resolvers` (`^7.0.9`).
  * Folder `context/` dan `components/kasir/` sudah dibuat.
* **Sesi A — Praktik Terpandu (SELESAI):**
  * **A1 (`lib/keranjang.js`):** `TINGKAT_DISKON` (5%, 10%, 15%), `KERANJANG_AWAL`, `keranjangReducer` (`tambah`, `ubahJumlah`, `hapus`, `kosongkan`, `default`), `persenDiskon`, `hitungRingkasan`, `kurangiStok`, dan `menujuDiskonBerikutnya`.
  * **A2 (`context/KeranjangContext.js`):** `KeranjangProvider` (`useReducer`, `useMemo`, `useCallback`) dan hook `useKeranjang()` dengan pengaman error di luar Provider.
  * **A3 (`lib/skema.js`):** Skema Zod `skemaBarang`, `METODE_BAYAR`, `buatSkemaPembayaran(total)` (dengan `.refine` uang tunai cukup), dan `galatPerKolom`.
  * **A4 (`components/kasir/FormPembayaran.js`):** Form pembayaran berbasis React Hook Form + `zodResolver(skema)` dinamis (`useMemo`), `useWatch` untuk `metode` (Tunai/QRIS) dan `bayar` (hitung kembalian langsung), serta `reset(AWAL)` setelah submit. Diuji terisolasi di `/latihan`.
  * **Uji Terminal (`latihan/uji-kasir.mjs`):** Lulus 100% seluruh skenario **A–L** (reducer + skema Zod).
* **Sesi B — Sprint Modul Kasir (SELESAI):**
  * `components/Navbar.js`: Diperbarui menjadi menu `Barang` (`/`) dan `Kasir` (`/kasir`) memakai `<Link>`.
  * `app/kasir/page.js` & `components/kasir/HalamanKasir.js`: Halaman `/kasir` dengan `useFetch("/data/barang.json")` (state memuat, gagal + coba lagi, dan `KeranjangProvider`).
  * `components/kasir/PilihBarang.js`: Pencarian nama/kode, tampilan harga & sisa stok real-time (`stok - diKeranjang`), dan tombol `+` nonaktif saat sisa `<= 0`.
  * `components/kasir/Keranjang.js`: Kontrol `-`, input jumlah (`max={i.stok}`), `+`, dan hapus item dengan `aria-label`.
  * `components/kasir/RingkasanBelanja.js`: Subtotal, diskon bertingkat, total, dan info selisih belanja menuju diskon berikutnya.
  * `components/kasir/Struk.js`: Tampilan struk transaksi berhasil (`role="status"`) dan tombol `Transaksi baru`.
  * `components/kasir/Kasir.js`: Orkestrator kasir terhubung ke `useLocalStorage("inventaris:barang", barangAwal)` agar transaksi mengurangi stok di halaman Barang.
* **Tambahan Fitur Paginasi Dinamis (`KontrolDaftar.js` & `ManajemenBarang.js`):**
  * Menambahkan `perHalaman: 5` pada `KUERI_AWAL` di `ManajemenBarang.js` dan dropdown pilihan jumlah item per halaman (`5, 10, 15, 20, 25`) pada `KontrolDaftar.js` (`lg:grid-cols-4`).
* **Verifikasi:** 12 skenario uji manual di `/kasir` & paginasi dinamis di `/` lolos; `npm run lint` (0 error/warning) dan `npm run build` Next.js 16.4.6 Turbopack lolos (`/`, `/kasir`, `/latihan` ter-build statis).

---

## 11. Implementasi Pertemuan 8: Unit Testing, Debugging, ESLint, Prettier, & JSDoc (SELESAI)
* **Panduan Sumber:** `modul/P08/1-materi.pdf`, `modul/P08/2-praktik.pdf`, & `modul/P08/3-slide.pdf` (Unit SKKNI `J.620100.033.02`, `J.620100.023.02`, `J.620100.025.02`).
* **Persiapan Alat Uji & Kualitas Kode (`inventaris-toko/`):**
  * Terpasang: `vitest` (`^5.1.2`), `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `@testing-library/jest-dom`, `@vitest/coverage-v8`, `prettier`, dan `eslint-plugin-jsdoc`.
  * `vitest.config.mjs`: Konfigurasi `environment: "jsdom"`, `oxc` JSX parser untuk file `.js`, alias `@/`, `vitest.setup.js` (`jest-dom` + `cleanup()`), dan provider coverage `v8`.
  * `eslint.config.mjs`, `.prettierrc` (`printWidth: 120`), `.prettierignore`, serta `// prettier-ignore` pada tabel `lib/data-barang.js`.
* **Suite Pengujian Otomatis (131 Test di 8 Berkas — 100% Lolos):**
  * `__tests__/keranjang.test.js` (34 test): Reducer keranjang, *immutability*, `persenDiskon` (`it.each` 7 nilai batas), `hitungRingkasan`, `kurangiStok`, `menujuDiskonBerikutnya`.
  * `__tests__/algoritma.test.js` (19 test) + `lib/algoritma.js`: `linearSearch`, `binarySearch`, `bubbleSort` (optimasi berhenti dini), `selectionSort`, `insertionSort`, `urutkanBerdasarkan`.
  * `__tests__/barang.test.js` (19 test): `statusStok` (`it.each`), `kelompokkanPerKategori`, `ringkasanStok`, CRUD murni, `validasiBarang`, `adaGalat`, `formatRupiah`.
  * `__tests__/komponen.test.jsx` (16 test): `LabelStok`, `Paginasi`, integrasi Kasir dalam `KeranjangProvider`, `FormPembayaran`, dan test regresi **`UJ-33`**.
  * `__tests__/skema.test.js` (15 test): `skemaBarang`, `buatSkemaPembayaran` (termasuk batas uang kurang Rp 1), `galatPerKolom`.
  * `__tests__/kueri.test.js` (13 test): Pencarian, filter kategori, keempat mode urut, paginasi, penjepitan halaman, *immutability*.
  * `latihan/berbug.js` & `latihan/berbug.test.js` (11 test): Latihan berburu & mengunci 5 bug klasik (`.reduce` tanpa nilai awal `0`, batas `>` vs `>=`, `0/0` `NaN`, mutasi `.sort()`, normalisasi kode).
  * `__tests__/hook.test.js` (4 test): `useDebounce` (`vi.useFakeTimers()`) dan `useLocalStorage`.
* **Debugging & Perbaikan Bug Produksi:**
  * `components/kasir/Keranjang.js`: Ekstraksi komponen `InputJumlah` agar saat kasir mengosongkan kolom jumlah sementara dengan *Backspace* (`""`), baris barang tidak terhapus oleh reducer dan terpulihkan saat `onBlur` (dikunci oleh test regresi `UJ-33`).
* **Dokumentasi Kode & Bukti Asesor:**
  * Seluruh fungsi ekspor di `lib/` dikonversi menjadi `export function` dan dilengkapi JSDoc (`@param`, `@returns`, `@throws`, `@example`).
  * `docs/tabel-skenario-uji.md`: Tabel 33 skenario uji (`UJ-01` s.d. `UJ-33`), analisis bug & perbaikan, serta laporan coverage (`lib/` **100% Statements & Lines, 99.19% Branch**).
* **Verifikasi:** `npm run test:run` (8 berkas, 131 test lolos), `npm run coverage` (`lib/` 100%), `npm run lint` (0 error/warning), `npm run format:cek` lolos, dan `npm run build` Next.js 16.4.6 Turbopack lolos.

---

## 12. Implementasi Pertemuan 9: App Router, Layout, dan Rute Dinamis (SELESAI)
* **Panduan Sumber:** `modul/P09/1-materi.pdf`, `modul/P09/2-praktik.pdf`, & `modul/P09/3-slide.pdf` (Unit SKKNI `J.620100.019.02` & `J.620100.017.02`).
* **Pustaka Data & Fungsi Murni (`lib/`):**
  * `lib/toko.js`: Sumber kebenaran tunggal `NAMA_TOKO` (`"Toko Daeng 24 Jam"`) dan susunan 4 menu navigasi `MENU` (`/`, `/barang`, `/kasir`, `/tentang`).
  * `lib/barang.js`: Penambahan fungsi murni ber-JSDoc `cariBarang(daftar, id)` (konversi `Number(id)` & validasi bilangan bulat) dan `barangSekategori(daftar, barang)` (filter kategori sama tanpa barang acuan, urut `localeCompare("id")`).
* **Pemisahan Server vs Client Component di Daun (`components/`):**
  * `components/NavLink.js` (`"use client"`): Komponen daun pembaca `usePathname()` dengan logika anti-bug `startsWith` (`pathname === href || (href !== "/" && pathname.startsWith(\`${href}/\`))`), `aria-current="page"`, dan pill aktif *Clean Modern SaaS*.
  * `components/Navbar.js` (tetap *Server Component*): Header *sticky glassmorphism* yang merender `MENU` menggunakan `<NavLink>`.
  * `components/Footer.js` (*Server Component*): Penghapusan atribut lama `id="tentang"`.
  * `components/TombolKembali.js` (`"use client"`): Tombol kembali berbasis `useRouter().back()`.
  * `components/ManajemenBarang.js`: Kolom `nama` pada `TabelData` diubah menjadi tautan `<Link href={\`/barang/\${b.id}\`}>` dan judul tab diseragamkan menjadi `` `Barang (${daftar.length}) · ${NAMA_TOKO}` ``.
* **Root Layout, Penanganan Keadaan, & 5 Halaman Utama (`app/`):**
  * `app/layout.js`: `RootLayout` membungkus seluruh aplikasi dengan `Navbar`, `<main>`, dan `Footer` satu kali, dilengkapi `metadata.title` bertemplate `` `%s · ${NAMA_TOKO}` `` dan default `` `Inventaris ${NAMA_TOKO}` ``.
  * `app/page.js` (`/` — *Server Component*): Sapaan beranda, 4 `KartuStatistik`, daftar **Perlu diisi ulang (5)** terurut stok terkecil dengan tautan ke detail, serta tombol pintas ke `/barang` dan `/kasir`.
  * `app/barang/page.js` (`/barang` — *Server Component*): Metadata `"Barang"` + render `<HalamanBarang />`.
  * `app/barang/[id]/page.js`, `loading.js`, & `not-found.js` (`/barang/[id]`): Rute dinamis async (`await params`) dengan `generateStaticParams()` (prerender 12 barang untuk Next.js 16 `cacheComponents: true`), `generateMetadata`, `notFound()`, `<TombolKembali />`, detail `<dl>` 5 atribut, rekomendasi barang sekategori, skeleton `aria-busy="true"`, dan halaman *Barang tidak ditemukan*.
  * `app/kasir/page.js` (`/kasir`): Dibersihkan dari `Navbar`/`Footer` lokal dengan metadata `"Kasir"`.
  * `app/tentang/page.js` (`/tentang` — *Server Component*): Penjelasan proyek sertifikasi BNSP Junior Programmer dan tabel semantik 6 teknologi.
  * `app/error.js` (`"use client"`, prop `retry` Next.js 16.4) & `app/not-found.js` (404 global).
* **Pengujian Otomatis & Dokumentasi Portofolio:**
  * `__tests__/barang.test.js` (+9 test untuk `cariBarang` & `barangSekategori`) dan `__tests__/navlink.test.jsx` (+5 test menu aktif dengan `vi.hoisted` & `vi.mock("next/navigation")`, termasuk regresi `/kasirr`).
  * `docs/penelusuran-rute-p09.md`: Dokumentasi struktur `app/`, Tabel C2 penelusuran URL ke berkas, dan evaluasi C3 `"use client"`.
* **Verifikasi:** `npm run test:run` (9 berkas, **145 test lolos**), `npm run lint` (0 error/warning), `npm run format:cek` lolos, dan `npm run build` Next.js 16.4.6 Turbopack lolos (21 halaman statis/PPR terbentuk).

---

## 13. Implementasi Pertemuan 10: Data di Server dan Route Handler (SELESAI)
* **Panduan Sumber:** `modul/P10/1-materi.pdf`, `modul/P10/2-praktik-gambar-v3.pdf`, & `modul/P10/3-slide.pdf` (Unit SKKNI `J.620100.019.02`).
* **Satu Sumber Data Server (`inventaris-toko/data/` & `lib/`):**
  * `data/barang-awal.json`: Master data awal 12 barang (terlacak di Git), disalin ke `data/barang.json` (diabaikan di `.gitignore`) melalui skrip `npm run data:reset`.
  * `lib/repo-barang.js`: Satu-satunya modul baca/tulis berkas JSON (`folderData`, `ambilSemuaBarang` dengan auto-copy saat `ENOENT`, dan `simpanSemuaBarang`) memakai path statis `path.join(process.cwd(), "data")` agar bebas peringatan *Dynamic filesystem access*.
  * `lib/data-barang-server.js`: Fungsi Server Component `ambilBarangTercache()` dengan `"use cache"`, `cacheTag("barang")`, dan `cacheLife("hours")`.
  * `lib/respons.js` & `lib/klien-api.js`: Helper respons Route Handler seragam (`gagal`, `bacaJson` anti-500) serta helper `panggilApi` di klien yang aman terhadap respons `204 No Content` dan kegagalan jaringan.
* **Route Handler REST API (`app/api/`):**
  * `app/api/barang/route.js`: `GET` (filter `?kata=` & `?kategori=`, serta tantangan `?urut=` & `?halaman=` memakai `terapkanKueri`) dan `POST` (validasi `skemaBarang` Zod, cek kode ganda `409`, `revalidateTag("barang", { expire: 0 })`, status `201 Created` + header `Location`).
  * `app/api/barang/[id]/route.js`: `GET` (`200`/`404`), `PUT` (`404` $\rightarrow$ `400` $\rightarrow$ `409` kode barang lain $\rightarrow$ `200` + `revalidateTag`), dan `DELETE` (`404` / `204 No Content` tanpa body + `revalidateTag`). Metode lain otomatis `405`.
  * `app/api/transaksi/route.js`: `POST` transaksi kasir yang memvalidasi item (`400`/`404`), kecukupan stok (`409`), menghitung ulang harga & total murni dari data server (mengabaikan harga palsu kiriman browser), memvalidasi `buatSkemaPembayaran` (`400`), mengurangi stok + `revalidateTag`, dan mengembalikan struk `201 Created`.
  * `app/api/ringkasan/route.js` (*Tantangan Sprint*): `GET` mengembalikan metrik `ringkasanStok` langsung dari data server.
* **Server Component, Metadata, Gambar, & Font Lokal:**
  * `app/page.js` & `app/barang/[id]/page.js`: Membaca `await ambilBarangTercache()`, dilengkapi `metadata.description` / `generateMetadata` dinamis, serta ilustrasi kategori `<Image width={160} height={120} />` (`public/gambar/kategori/*.png` berukuran `800×600`).
  * `app/layout.js`, `app/globals.css`, & `app/icon.svg`: Integrasi `next/font/local` (`app/fonts/inter-latin-wght-normal.woff2` SIL OFL tanpa butuh internet saat build), variabel `--font-inter` pada `@theme` Tailwind v4, `metadata.openGraph`, dan penggantian `favicon.ico` dengan `icon.svg`.
* **Integrasi Client Component & Pengujian Otomatis:**
  * `HalamanBarang.js`, `ManajemenBarang.js`, `FormBarang.js`, `HalamanKasir.js`, `Kasir.js`, dan `FormPembayaran.js` sepenuhnya terhubung ke API (`useState` menggantikan `localStorage`, indikator `"Menyimpan..."`, pesan `role="alert"`, form/keranjang tidak hilang saat ditolak server, serta paginasi dinamis `perHalaman: 5` tetap terjaga).
  * `__tests__/api-barang.test.js` (`@vitest-environment node`): **18 unit test** Route Handler (14 test inti + 4 test pengayaan C5 & Tantangan) dengan folder sementara terisolasi di `os.tmpdir()`.
* **Verifikasi:** `npm run test:run` (10 berkas, **163 test lolos**), `npm run lint` (0 error/warning), `npm run format:cek` lolos, dan `npm run build` Next.js 16.4.6 Turbopack lolos bersih.

---

## 14. Implementasi Pertemuan 11: Server Actions, Validasi Server, dan Rute Terproteksi (SELESAI)
* **Panduan Sumber:** `modul/P11/1-materi.pdf`, `modul/P11/2-praktik-gambar-v4.pdf`, & `modul/P11/3-slide.pdf` (Unit SKKNI `J.620100.019.02` & `J.620100.017.02`).
* **Environment, Paket, & Pustaka Sesi JWT (`inventaris-toko/`):**
  * Terpasang: `jose` (penandatanganan & verifikasi JWT HS256 tanpa `next/headers`) dan `server-only` (penjaga modul khusus server).
  * `.env.local` (diabaikan Git) & `.env.example` (dilacak Git lewat `!.env.example` di `.gitignore`): `SESSION_SECRET` acak 32-byte base64, `ADMIN_USERNAME=admin`, dan `ADMIN_PASSWORD="TokoMaju#2026"` (diapit tanda kutip ganda agar tidak terpotong oleh `#`).
  * `lib/token.js`: `LAMA_SESI` (8 jam), `NAMA_COOKIE = "sesi"`, `buatToken`, dan `bacaToken`.
  * `lib/sesi.js` (`import "server-only"`): `ambilSesi`, `simpanSesi` (`httpOnly: true`, `sameSite: "lax"`, `secure` di produksi, `maxAge: 8 jam`), `hapusSesi`, `cocokKredensial` (`timingSafeEqual` anti *timing attack*), `simpanPesanKilat` / `ambilPesanKilat` (*flash message*), dan `ambilIpPemohon`.
  * `lib/batas-login.js` (*Tantangan Sprint*): Pembatas percobaan login gagal berbasis `Map` di memori server (`MAKS_PERCOBAAN_LOGIN = 5` per IP dalam jendela 10 menit).
  * `lib/skema.js`, `lib/respons.js`, & `lib/toko.js`: Penambahan `skemaMasuk`, helper otorisasi Route Handler `wajibAdmin(ambilSesi)` (`401`), dan menu `{ href: "/admin", label: "Admin" }` (tetap menjaga `NAMA_TOKO = "Toko Daeng 24 Jam"`).
* **Pertahanan Berlapis (3 Lapis), Server Actions, & Halaman Admin:**
  * **Lapis 1 (`proxy.js`):** Proxy Next.js 16 (`matcher: ["/admin/:path*"]`) memeriksa token cookie sebelum halaman dirender dan mengalihkan (`307`) ke `/login?dari=<pathname>` bila belum masuk.
  * **Lapis 2 (`app/admin/layout.js`):** Komponen async `PenjagaAdmin` di dalam `<Suspense>` memanggil `ambilSesi()`, menampilkan bar status `"Masuk sebagai admin"` berikon `ShieldCheck` dan form tombol `Keluar`.
  * **Lapis 3 (`app/admin/aksi.js` & Route Handler `/api/barang*`):**
    * Server Actions `"use server"`: `simpanBarang` (cek sesi $\rightarrow$ validasi ulang `skemaBarang` $\rightarrow$ cek duplikasi kode $\rightarrow$ simpan + *flash message* $\rightarrow$ `updateTag(TAG_BARANG)` $\rightarrow$ `redirect("/admin/barang")`), `hapusBarangAksi`, `masuk` (validasi `skemaMasuk`, *rate limit* IP, pesan umum tanpa membocorkan bagian yang salah, serta pencegahan *open redirect* `dari.startsWith("/admin")`), dan `keluar`.
    * API `POST /api/barang`, `PUT /api/barang/[id]`, dan `DELETE /api/barang/[id]` memanggil `wajibAdmin(ambilSesi)` $\rightarrow$ `401` tanpa sesi (`GET` tetap publik).
  * **Halaman & Komponen Admin:** `app/login/page.js` (`<Suspense>` + `FormMasuk.js`), `app/admin/page.js` (dasbor ringkasan), `app/admin/barang/page.js` (tabel urut kode + `PesanKilat.js` + `TombolHapus.js`), `app/admin/barang/baru/page.js`, `app/admin/barang/[id]/edit/page.js`, `FormBarangAdmin.js` (`useActionState` + `key={isian.kategori}` anti-reset `<select>` React 19), dan `TombolKirim.js` (`useFormStatus`).
* **Katalog Publik Hanya-Baca & Suspense Navbar:**
  * `app/barang/page.js` & `components/KatalogBarang.js`: Mengirim hanya kolom katalog publik dari Server Component ke Client Component untuk pencarian, filter, urut, dan paginasi dinamis (`perHalaman: 5`) tanpa tombol ubah/hapus. Komponen lama (`ManajemenBarang.js`, `FormBarang.js`, `HalamanBarang.js`) dihapus.
  * `components/Navbar.js`: Membungkus `<DaftarMenu>` dengan `<Suspense fallback={<DaftarMenu Tautan={TautanPolos} />}>` agar kompatibel dengan Cache Components pada rute dinamis `/admin/barang/[id]/edit`.
* **Pengujian Otomatis & Verifikasi Produksi:**
  * `__tests__/token.test.js` (+8 test JWT `jose`), `__tests__/form-admin.test.jsx` (+3 test RTL & regresi `<select>`), `__tests__/aksi-admin.test.js` (+7 test C5 & tantangan *rate limit* / *open redirect*), dan `__tests__/api-barang.test.js` (+1 test proteksi `401`).
  * **Verifikasi:** `npm run test:run` (13 berkas, **182 test lolos**), `npm run lint` (0 error/warning termasuk JSDoc), `npm run format:cek` lolos, `npm run build` Next.js 16.4.6 Turbopack lolos dengan `ƒ Proxy (Middleware)`, dan uji HTTP server produksi terverifikasi.

---

## 15. Implementasi Pertemuan 12: MySQL dan SQL Dasar (SELESAI)
* **Panduan Sumber:** `modul/P12/1-materi.pdf`, `modul/P12/2-praktik.pdf`, & `modul/P12/3-slide.pdf` (Unit SKKNI `J.620100.020.02` — Menggunakan SQL).
* **Lingkungan Database Lokal:** Laragon MySQL `8.0.30` (`D:\laragon\bin\mysql\mysql-8.0.30-winx64`, database `inventaris_toko` ber-charset `utf8mb4_unicode_ci`). Kode aplikasi Next.js belum diubah pada P12 (migrasi `lib/repo-barang.js` dijadwalkan pada Pertemuan 14).
* **ERD & Skrip SQL (`inventaris-toko/database/`):**
  * `database/erd.mmd` & `database/erd.svg`: Diagram ERD 5 tabel hasil normalisasi 3NF dengan notasi kaki gagak (*crow's foot*), penanda `PK`/`FK`/`UQ`, garis putus-putus relasi opsional `pelanggan` $\rightarrow$ `transaksi`, dan tabel penghubung `detail_transaksi`.
  * `database/inventaris.sql`: Skrip idempoten (`DROP DATABASE IF EXISTS inventaris_toko`) pembentuk 5 tabel `InnoDB` berurutan (`kategori`, `barang`, `pelanggan`, `transaksi`, `detail_transaksi`), 20 definisi constraint (`PK`, `UNIQUE`, `FOREIGN KEY` dengan `RESTRICT`/`CASCADE`/`SET NULL`, serta `CHECK` `harga > 0`, `stok >= 0`, `bayar >= total`, `jumlah > 0`), dan **62 baris data contoh resmi** (`5 kategori` termasuk `Bumbu Dapur` tanpa barang, `12 barang` identik `data/barang-awal.json`, `8 pelanggan`, `10 transaksi`, `27 detail_transaksi`).
  * `database/latihan-ddl-dml.sql`: Skrip praktik Sesi A3 (`ALTER TABLE` tambah/ubah/ganti nama/hapus kolom, `INSERT` + `LAST_INSERT_ID() = 13`, `UPDATE` rumus stok, `DELETE`, dan proteksi `SET SQL_SAFE_UPDATES = 1` $\rightarrow$ `ERROR 1175`).
  * `database/cek-inventaris.sql`: Pemeriksaan 5 bagian (jumlah baris `5/12/8/10/27`, 3 pengecekan integritas struk `HARUS KOSONG` = 0 baris anomali, serta daftar 20 constraint di `information_schema.TABLE_CONSTRAINTS`).
  * `database/query-dasar.sql`: Terjemahan 12 kalimat kebutuhan toko menjadi query `SELECT` dasar (`Q1`–`Q12`), terverifikasi 100% identik dengan keluaran kunci modul.
  * `database/tantangan-siap.sql` & `database/erd-tantangan.svg` (*Tantangan Kategori Siap*): Skrip aditif pembuat tabel `pemasok` (3 baris) + kolom `barang.pemasok_id` (`ON DELETE SET NULL`), diagram SVG ERD 6 tabel, serta constraint `ck_detail_subtotal CHECK (subtotal = harga * jumlah)` (teruji menolak salah hitung dengan `ERROR 3819`).
* **Dokumentasi Portofolio & Pengamanan Git:**
  * `docs/catatan-sql-p12.md` & `docs/bukti-unit-020-p12.png`: Ringkasan normalisasi 1NF–3NF, bukti keluaran & tangkapan layar `cek-inventaris.sql`, tabel log asli 10 skenario galat DDL/constraint (`1824`, `3780`, `1175`, `1062`, `1452`, `3819`, `1048`, `1451` kategori & barang, `1265`), bukti ekspor-impor `mysqldump` ke `uji_impor` (`27` baris `detail_transaksi`), kunci kuis C5, 5 query latihan mandiri C6, dan jawaban 12 Soal Latihan Konsep.
  * `.gitignore` & `.prettierignore`: Pengamanan `cadangan.sql` agar hasil `mysqldump` tidak ter-commit dan pengabaian folder `database/` pada Prettier.
* **Kesiapan Pertemuan Berikutnya & Verifikasi:**
  * Database `inventaris_toko` di Laragon MySQL 8.0.30 siap dipakai untuk **Pertemuan 13** (`LIKE`, `BETWEEN`, `GROUP BY`, `VIEW`, transaksi SQL, serta perbandingan `INNER JOIN` vs `LEFT JOIN` memanfaatkan kategori `Bumbu Dapur` `id = 5` yang sengaja belum memiliki barang) dan **Pertemuan 14** (migrasi `lib/repo-barang.js` ke MySQL dengan ID barang `1`–`12` yang persis sama dengan `data/barang-awal.json`).
  * **Verifikasi:** `inventaris.sql` idempoten (62 baris), `cek-inventaris.sql` 0 anomali, `mysqldump` ke `uji_impor` = 27 baris detail, `npm run format:cek` lolos, `npm run lint` 0 warning/error, `npm run test:run` (**182 test lolos**), dan `npm run build` Next.js 16.4.6 Turbopack lolos bersih.

---

## 16. Implementasi Pertemuan 13: SQL Lanjutan — Laporan, JOIN, Subquery, VIEW, Index, & Transaksi (SELESAI)
* **Panduan Sumber:** `modul/P13/1-materi.docx` & `modul/P13/2-praktik (1).docx` (Unit SKKNI `J.620100.020.02` — Menggunakan SQL).
* **Metode & Preferensi Terminal Peserta:**
  * Dikerjakan secara **Guided Hands-on Coding** menggunakan **Terminal Laragon (`mysql -h 127.0.0.1 -u root inventaris_toko`)** dengan penyajian syntax SQL 1 baris (1 perintah = 1 *screenshot*) dan pembersih layar `system cls;`.
* **Skrip SQL Lanjutan (`inventaris-toko/database/`):**
  * `database/laporan.sql`: Lengkap **20 query laporan (`L01`–`L20`)** dalam 4 kelompok (penyaringan & pagination `BETWEEN`/`IN`/`LIKE`/`LIMIT ... OFFSET`, agregasi `COUNT`/`SUM`/`MIN`/`MAX`/`AVG`/`GROUP BY`/`HAVING`, `INNER JOIN`/`LEFT JOIN`/anti-join/`COALESCE`, serta subquery skalar/`NOT EXISTS`/berkorelasi) lengkap dengan komentar 3 bagian (pertanyaan, teknik, halaman pemakai P15–P16).
  * `database/objek.sql`: Pembuatan `VIEW v_barang_lengkap` & `v_penjualan_harian`, index `idx_barang_nama` & `idx_transaksi_waktu`, serta uji perbandingan 3 rencana `EXPLAIN` (`const`, `range`, `ALL`).
  * `database/transaksi-penjualan.sql`: Pengujian 4 skenario transaksi penjualan (`COMMIT` atomik berhasil, `ROLLBACK` saat `ERROR 3819` `ck_barang_stok`, bahaya *autocommit* struk yatim `TRX-20261118-003`, serta pola penjaga `WHERE stok >= jumlah` + `ROW_COUNT()`).
  * `database/debug-query.sql` & `database/soal-asesmen.sql`: 10 kasus debugging query bermasalah (`D01`–`D10`) dan 6 soal mandiri gaya asesmen (`S1`–`S6`, termasuk `VIEW v_stok_menipis` & transaksi penjualan Dewi Lestari).
  * `database/tantangan-p13.sql` (*Tantangan Kategori Siap*): `L21` penjualan mingguan per pelanggan (`YEARWEEK(waktu, 1)`), `L22` persentase kontribusi kategori terhadap pendapatan kotor (total genap `100%` termasuk `Bumbu Dapur` `0.00%`), serta *covering index* `idx_transaksi_riwayat` untuk `L13` yang terbukti menghilangkan `Using filesort` (`type = index`, `Extra = Using index`).
* **Dokumentasi Portofolio & Kesiapan Pertemuan 14:**
  * `docs/catatan-sql-p13.md`: Dokumentasi pemetaan `L01`–`L20` ke halaman P15–P16 (C3), perbandingan `EXPLAIN`, log 4 skenario transaksi, analisis `D01`–`D10` (C2), hasil `S1`–`S6` (C4), bukti keluaran tantangan `L21`–`L22` & index `L13`, serta kunci kuis C6.
  * Database `inventaris_toko` telah direset bersih kembali ke kondisi standar (`inventaris.sql` + `objek.sql`: 62 baris data contoh, 0 anomali pada `cek-inventaris.sql`, serta `v_barang_lengkap` & `v_penjualan_harian` siap dipakai saat migrasi `mysql2/promise` di **Pertemuan 14**).
  * **Verifikasi:** Seluruh berkas SQL lolos eksekusi di MySQL 8.0.30, `npm run format:cek` lolos, `npm run lint` 0 warning/error, `npm run test:run` (**182 test lolos**), dan `npm run build` Next.js 16.4.6 Turbopack lolos bersih.

---

## 17. Implementasi Pertemuan 14: Menerapkan Akses Basis Data — Next.js & MySQL (SELESAI)
* **Panduan Sumber:** `modul/P14/1-materi.docx` & `modul/P14/2-praktik (1).docx` (Unit SKKNI `J.620100.021.02` — Menerapkan Akses Basis Data).
* **Koneksi, Pengguna Khusus, & Pool MySQL (`inventaris-toko/`):**
  * Pengguna database khusus aplikasi `'toko_app'@'localhost'` (*least privilege*, terbatas pada `inventaris_toko.*` dan `inventaris_toko_test.*`).
  * Paket `mysql2` (`^3.26.1`), konfigurasi `.env.local` (`DB_NAME=inventaris_toko`, `DB_PASSWORD` berapit kutip ganda karena mengandung `#`), `.env.test.local` (`DB_NAME=inventaris_toko_test`), dan `.env.example` bersih berisi placeholder.
  * `lib/db.js`: Singleton `mysql.createPool` dengan `import "server-only"`, `connectionLimit: 10`, `waitForConnections: true`, `decimalNumbers: true`, `dateStrings: true`, dan penyimpanan `globalThis.poolInventaris` saat development.
  * `scripts/db-reset.mjs` & `package.json`: Skrip `npm run db:reset` dan `npm run db:reset:test` pembentuk ulang skema & data awal dari `database/inventaris.sql` + `database/objek.sql`.
* **Lapisan Repositori Berparameter & Cache Server (`lib/` & `app/`):**
  * `lib/repo-barang.js`: Mengganti akses berkas JSON menjadi query `mysql2/promise` berparameter `?` anti-SQL injection (`idSah`, `ambilSemuaBarang`, `saringBarang`, `ambilBarang`, `ambilBarangByKode`, `kodeDipakai`, `simpanBarangBaru` dengan `INSERT ... SELECT k.id FROM kategori`, `perbaruiBarang`, `hapusBarangById`, dan `kurangiStokBarang`).
  * `lib/data-barang-server.js`, `app/barang/[id]/page.js`, & `app/admin/barang/[id]/edit/page.js`: Penambahan `ambilBarangTercacheById(id)` (`"use cache"`, `cacheTag("barang")`, `cacheLife("hours")`).
  * `app/admin/aksi.js` & `app/api/**`: Migrasi `simpanBarang`, `hapusBarangAksi`, `GET/POST /api/barang`, `GET/PUT/DELETE /api/barang/[id]`, dan `POST /api/transaksi` ke fungsi repositori MySQL sambil menjaga fitur *flash message* (`simpanPesanKilat`), *rate limit* login (`batas-login.js`), paginasi `?urut=&halaman=`, dan `/api/ringkasan`.
  * **Tantangan Kategori Siap:** Penyaringan `GET /api/barang?kata=...&kategori=...` langsung di SQL (`saringBarang` memakai `LIKE ?` dengan wildcard `%` pada elemen parameter) serta fungsi `ambilBarangByKode(kode)` lengkap dengan pengujian anti-SQL injection (`' OR '1'='1`).
* **Pengujian Terisolasi, Portofolio, & Verifikasi Produksi:**
  * `vitest.config.mjs` (alias `server-only` ke `empty.js` & `fileParallelism: false`) + `vitest.setup.js` (`nextEnv.loadEnvConfig`), `__tests__/repo-barang.test.js` (+13 test lapisan data & SQL injection), dan `__tests__/api-barang.test.js` (20 test terhadap `inventaris_toko_test`, termasuk penolakan *foreign key* `ER_ROW_IS_REFERENCED_2` / `1451`).
  * `docs/catatan-akses-db-p14.md`: Dokumentasi alur koneksi & pool, audit keamanan query C3, referensi 10 galat C2/C4, kunci kuis C5, dan jawaban 12 soal latihan konsep.
  * **Verifikasi:** `npm run test:run` (14 berkas, **196 test lolos**; `inventaris_toko` tetap utuh 12 barang), `npm run lint` (0 error/warning termasuk JSDoc), `npm run format:cek` lolos, `npm run build` Next.js 16.4.6 Turbopack lolos (`29/29` rute terbentuk), dan uji HTTP server produksi terverifikasi.

---

## 18. Aset Statis & Dokumentasi
* **Folder `public/`**:
  * `foto.jpg`: Foto profil kandidat (digunakan pada `/cv`).
  * `deepseek-icon.svg`: Ikon paus DeepSeek vektor resolusi tajam (`#4D6BFE`).
  * `deepseek.svg`: Logo DeepSeek utuh (ikon + teks).
  * `perkenalan.mp4`: File video pendukung komponen video CV.
* **Dokumentasi PDF & Laporan Praktik:**
  * `Penjelasan-Halaman-CV.pdf`: Laporan dokumentasi resmi 5 halaman A4 mengenai kode sumber `app/cv/page.js` lengkap dengan analisis semantik dan screenshot tampilan web (P1).
  * `Laporan-Praktik-Pertemuan-2.pdf`: Laporan resmi praktikum Pertemuan 2 (Arsitektur Reusable Library, Sprint B Mahasiswa, dan placeholder screenshot C3 & C4).
  * `laporan-p2.html`: File sumber template HTML A4 berstandar cetak presisi untuk konversi ke PDF via Microsoft Edge headless.
  * `screenshot-desktop.png` & `screenshot-mobile.png`: Tangkapan layar tampilan web portofolio.

---

## 19. Konfigurasi Git & Riwayat Milestone
* **Branch Utama:** `main`.
* **Remote Repository:** `https://github.com/Bhayu-Satriaa/raincamp`
* **File `.gitignore`:** Mengabaikan `html-practice/` dan folder latihan internal `belajar-js/`.
* **Riwayat Commit Utama:**
  * `c76d082`: Milestone Pertemuan 1 (Form, Katalog TokoKita, CV Semantik, Landing KasirKu, dan Laporan PDF).
  * `87e0dfc`: `feat(day2): implementasi modul pertemuan 2 - javascript modern es6+, lib nilai & hitung, dashboard mahasiswa, evaluasi c3-c4, serta laporan pdf`.
  * `55ba10d`: `feat(day3): implementasi modul pertemuan 3 - pustaka algoritma, async fetch dummyjson, halaman web produk-api, dayjs, dan 3 flowchart`.
  * `0d2a094`: `feat(p4): tambahkan Tombol, data-barang, lib barang, LabelStok, dan KartuBarang hasil hands-on coding`.
  * `d1e87c1`: `feat(p4): selesaikan modul p04 - navbar, footer, tabeldata generik, sprint ui inventaris toko maju jaya, dan desain modern saas`.
  * `b435478`: `feat(p5): selesaikan modul p05 - state, controlled form, validasi, dialog konfirmasi, dan manajemen barang`.
  * `4079734`: `feat(p6-p7): selesaikan modul p06 & p07 - custom hooks, paginasi dinamis, useReducer, context, react-hook-form, zod, dan modul kasir`.
  * `e632def`: `feat(p8): selesaikan modul p08 - vitest, react testing library, 131 test, fix bug keranjang, jsdoc, prettier, dan tabel skenario uji`.
  * `9be438e`: `feat(p9): selesaikan modul p09 - app router, root layout, rute dinamis barang/[id], navlink, 145 test, dan dokumentasi`.
  * `75173e6`: `feat(p10): selesaikan modul p10 - satu sumber data server, cache & revalidateTag, route handler api barang & transaksi, font inter lokal, next/image, dan 159 test`.
  * `1640d7e`: `feat(p10): tambahkan tantangan sprint /api/ringkasan, kueri ?urut=&halaman=, dan 4 test c5 (163 test)`.
  * `089387b`: `feat(p11): selesaikan modul p11 - server actions, validasi zod di server, sesi jwt jose, proxy.js, rute admin terproteksi, tantangan sprint, dan 182 test`.
  * `1b2b07c`: `feat(p12): selesaikan modul p12 - database mysql inventaris_toko 3nf, erd svg, 62 data contoh, query dasar q1-q12, tantangan siap, dan portofolio unit 020`.
  * `3e487a5`: `feat(p13): selesaikan modul p13 - 20 query laporan, view & index, transaksi penjualan, debug & soal asesmen, tantangan siap, dan portofolio unit 020`.
  * `9421249`: `feat(p14): selesaikan modul p14 - akses basis data mysql2 pool, query berparameter, test terisolasi inventaris_toko_test, tantangan siap, dan portofolio unit 021`.
* **Workflow Push:** Setiap ada perubahan fungsional atau dokumentasi, lakukan build check (`npm run build`), commit dengan format semantik (`feat:`, `docs:`), dan push ke `origin main`.
* **Pembuatan PDF:** Menggunakan Microsoft Edge headless via PowerShell:
  `Start-Process msedge -ArgumentList '--headless=new', '--print-to-pdf="<output.pdf>"', '--no-pdf-header-footer', '<file.html>' -Wait`

---

## 20. Proyek Pengayaan Mandiri: Mini-CRUD Mahasiswa (`D:\raincamp-simple-crud` — FOKUS LATIHAN AKTIF)
* **Status & Checkpoint Saat Ini:** **CHECKPOINT TAHAP 0 — Setup Proyek Pertama Kali via `npx create-next-app@latest`** di folder terpisah di luar `D:\raincamp` (mis. `D:\raincamp-simple-crud`), dilanjutkan **Guided Hands-on Coding** mulai Tahap 1.
* **Lokasi Folder Proyek:** `D:\raincamp-simple-crud` *(dibuat sejajar dengan `D:\raincamp`, bukan di dalamnya, agar tidak bentrok nested `.git` dan `package-lock.json`)*.
* **Tujuan Belajar:** Mengasah kemahiran langsung (*muscle memory*) membangun aplikasi **CRUD sederhana dari nol** menghubungkan **Next.js 16 (App Router) & React 19** langsung ke **MySQL (`mysql2/promise`)** pasca-Pertemuan 14 & persiapan sertifikasi BNSP Junior Programmer.
* **Lingkungan & Tech Stack:**
  * **Framework:** Next.js 16 (App Router, JavaScript `.js`, Tailwind CSS, ESLint, alias `@/*`, tanpa `src/`).
  * **Database Lokal:** MySQL 8.0.30 di Laragon (`D:\laragon`, dikelola via Terminal / HeidiSQL / phpMyAdmin).
  * **Driver Database:** `mysql2` (`mysql2/promise` dengan *Connection Pool* & *Prepared Statement* `?` anti SQL Injection) + `server-only`.
  * **Perintah Setup Awal Pertama Kali (jalankan dari `D:\`):**
    ```powershell
    cd D:\
    npx create-next-app@latest raincamp-simple-crud --js --tailwind --eslint --app --no-src-dir --no-cache-components --import-alias "@/*" --use-npm --yes
    cd D:\raincamp-simple-crud
    npm install mysql2 server-only
    npm run dev
    ```
* **Skema Database (`latihan_nextjs`) & Tabel (`mahasiswa`):**
  ```sql
  CREATE DATABASE IF NOT EXISTS latihan_nextjs;
  USE latihan_nextjs;

  CREATE TABLE mahasiswa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nim VARCHAR(20) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    prodi VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  ```
* **Arsitektur Berkas Mini-Project (Jembatan Laravel $\leftrightarrow$ Next.js):**
  * `.env.local` $\rightarrow$ Kredensial `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (padanan `.env` Laravel).
  * `lib/db.js` $\rightarrow$ Singleton `mysql.createPool(...)` agar koneksi efisien saat *hot-reload* `next dev` (padanan `config/database.php`).
  * `app/api/mahasiswa/route.js` $\rightarrow$ `GET` (`SELECT * FROM mahasiswa ORDER BY id DESC`) & `POST` (`INSERT INTO mahasiswa ... VALUES (?, ?, ?)`).
  * `app/api/mahasiswa/[id]/route.js` $\rightarrow$ `PUT` (`UPDATE mahasiswa SET ... WHERE id = ?`) & `DELETE` (`DELETE FROM mahasiswa WHERE id = ?`).
  * `app/page.js` (atau `components/CrudMahasiswa.js`) $\rightarrow$ Satu halaman ringkas berisi Form Tambah/Edit (`nim`, `nama`, `prodi`) dan Tabel Data dengan tombol **Edit** & **Hapus**.
* **Urutan Panduan Belajar (*Guided Hands-on* 5 Tahap):**
  1. **Tahap 1 (Koneksi DB):** Buat database & tabel di Laragon MySQL, isi `.env.local`, dan buat `lib/db.js`.
  2. **Tahap 2 (READ):** Buat `GET /api/mahasiswa` dan tampilkan daftar baris dari MySQL ke tabel React.
  3. **Tahap 3 (CREATE):** Buat form input terkontrol dan `POST /api/mahasiswa` untuk menambah data baru ke MySQL.
  4. **Tahap 4 (UPDATE):** Tambahkan state mode edit pada form dan `PUT /api/mahasiswa/[id]` untuk mengubah baris di MySQL.
  5. **Tahap 5 (DELETE):** Tambahkan aksi hapus dan `DELETE /api/mahasiswa/[id]` untuk menghapus baris dari MySQL.
