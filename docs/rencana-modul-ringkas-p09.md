# Rencana Modul Ringkas React (P09) untuk Jian

Status: rencana, belum dieksekusi. Dibuat 30 Nov 2026.
Tujuan: paham React/Next tanpa tenggelam di syntax, lalu tetap menyelesaikan P09.

---

## 1. Diagnosis: kenapa 9 pertemuan terasa copy-paste

Bukan karena materinya terlalu sulit. Tiga sebab yang bisa dibuktikan dari berkas proyek:

1. **Rasio noise terhadap konsep sangat tinggi.** `LabelStok.js` isinya ±20 baris, tapi yang benar-benar konsep (props + render bersyarat) cuma 4 baris. Sisanya Tailwind, `aria-hidden`, lookup table.
2. **Tidak pernah ada latihan menulis tanpa kunci.** Semua sesi A1-A5 formatnya "buka Kunci, salin". Tidak ada satu pun titik di mana kunci ditutup.
3. **Tidak ada checkpoint pemahaman.** Yang diperiksa selalu `npm run lint`, jumlah test, dan build. Ketiganya bisa lulus walau yang menulis adalah copy-paste.

Kesimpulan: yang perlu diperbaiki bukan jumlah materi, tapi **cara verifikasinya**.

---

## 2. Empat aturan modul baru

- **A1. Satu konsep = satu berkas ≤ 15 baris.** Tanpa Tailwind, tanpa library, tanpa async, tanpa TypeScript. Harus bisa dibaca habis dalam 30 detik.
- **A2. Kunci ditutup.** Jian menulis dari nol dengan bekal soal + nama berkas. Kunci dibuka setelah dia selesai dan menjalankannya.
- **A3. Satu pertanyaan "kenapa" per konsep**, dijawab pakai kalimat sendiri. Kalau tidak bisa menjawab, konsep diulang, bukan dilanjut.
- **A4. Syntax ribet disediakan, bukan dipraktikkan.** `await params`, `generateStaticParams`, `generateMetadata`, `Suspense/loading.js`, `error.js` + `retry`, `vi.hoisted` + `vi.mock`: dikasih utuh + 3 baris penjelasan. Tidak masuk latihan menulis.

---

## 3. Track A: 7 konsep inti (target 2 jam 45 menit)

Semua di `app/konsep/page.js` + `components/konsep/`. Folder ini dibuang setelah selesai.
Kolom "bukti nyata" = berkas di proyek yang sudah memakai konsep ini sekarang.

| # | Konsep | Yang ditulis (≤15 baris) | Pertanyaan cek | Bukti nyata | Waktu |
|---|--------|--------------------------|----------------|-------------|-------|
| K1 | Komponen = fungsi yang mengembalikan tampilan | `Halo.js`: satu fungsi, satu `<h1>` | Kenapa `<Halo />` bisa dipanggil seperti tag HTML? | `LabelStok.js` | 15 min |
| K2 | Props = argumen, satu arah, read-only | `Sapa.js` menerima `nama`, dipakai 3x dengan nilai beda | Kenapa anak tidak boleh mengubah props? | `KartuBarang` -> `LabelStok` | 20 min |
| K3 | Render daftar + `key` | `Daftar.js` dari array 3 string, lalu 3 objek | Apa yang rusak kalau `key` pakai index? | `.map()` di `page.js` | 20 min |
| K4 | Render bersyarat | `Stok.js`: `habis / menipis / aman` tanpa lookup table | Bedanya `&&` dan ternary, kapan pakai yang mana? | `LabelStok.js` | 20 min |
| K5 | State + re-render | `Penghitung.js`: `useState`, tombol `+1` | Kenapa UI berubah padahal fungsi dipanggil sekali? | `Penghitung.js` lama | 25 min |
| K6 | Event + controlled form + lifting state up | `Kotak.js`: induk punya state, anak punya `<input>` | Kenapa state harus di induk, bukan di input? | `ManajemenBarang` + `FormBarang` | 30 min |
| K7 | Batas Server vs Client | `Jam.js`: `"use client"` + `useState`, bandingkan yang tanpa | Kenapa `localStorage` tidak terlihat oleh Beranda? | Beranda P09 vs `/barang` | 25 min |

Checkpoint Track A (harus lulus sebelum Track B):
- [ ] 7 berkas jalan di `/konsep`, tidak ada error konsol.
- [ ] 7 pertanyaan cek dijawab lisan/tertulis, bukan dibaca dari kunci.
- [ ] Ujian akhir: tulis ulang K5 + K6 dari nol, kunci ditutup, maksimal 10 menit, jalan tanpa error.

---

## 4. Track B: menyelesaikan P09 (target 2 jam 30 menit)

Pembagian tugas supaya syntax ribet tidak memakan waktu pemahaman.

**Jian yang menulis (konsepnya sudah dilatih di Track A):**
1. `lib/toko.js` (2 konstanta)
2. `app/layout.js` (Navbar + `<main>` + Footer + metadata template)
3. `app/page.js` Beranda (hitung ringkasan + daftar perlu diisi)
4. `app/barang/page.js` (4 baris)
5. `app/barang/[id]/page.js` bagian tampilan saja, `params` sudah disiapkan
6. `app/tentang/page.js` (tabel teknologi)

**Disediakan utuh (disalin sekali, dibaca sekali, tidak dihafal):**
- `app/error.js`, `app/not-found.js`, `app/barang/[id]/not-found.js`, `app/barang/[id]/loading.js`
- `components/NavLink.js`, `components/TombolKembali.js`
- `generateStaticParams`, `generateMetadata`, dan `cariBarang`/`barangSekategori`
- `__tests__/navlink.test.jsx` (`vi.hoisted` + `vi.mock`)

**Urutan langkah:**
1. `lib/toko.js` + `app/layout.js` + pindahkan isi `app/page.js` lama ke `app/barang/page.js` (35 min)
2. Beranda baru di `app/page.js` (30 min)
3. Rute dinamis: `[id]` versi minimal dulu, `console.log` di terminal, lalu lengkapi (40 min)
4. `NavLink` + menu aktif + `TombolKembali` (25 min)
5. Status halaman: `loading`, `error`, `not-found` (15 min)
6. `/tentang` (10 min)

Checkpoint Track B:
- [ ] Tabel hasil uji P09 terpenuhi: `/`, `/barang`, `/barang/12`, `/kasir`, `/tentang` = 200; `/barang/99` dan `/barang/abc` tampil "tidak ditemukan"; `/kasirr` = 404.
- [ ] `npm run lint`, `npm run test:run`, `npm run build` bersih. Angka test diukur dulu di Windows sebelum dipakai sebagai target, karena catatan modul (130/139/144) berbeda dari memory proyek (131).
- [ ] Judul tab: `Barang (12) · Toko Maju Jaya`, `Sabun Cuci Piring · Toko Maju Jaya`, `Kasir · Toko Maju Jaya`.

---

## 5. Definition of done (yang menentukan "paham", bukan "selesai")

- Menulis `Penghitung.js` dari nol, tanpa membuka kunci, ≤10 menit, jalan.
- Menjelaskan 3 hal ini dengan kalimat sendiri: (a) kenapa UI berubah saat state berubah, (b) kenapa props tidak boleh diubah anak, (c) kenapa server tidak bisa baca `localStorage`.
- Bisa menunjukkan di berkas proyek sendiri: mana props, mana state, mana nilai turunan.

Kalau ketiganya belum, P09 tetap boleh diselesaikan, tapi labelnya "selesai dengan kunci", harus diulang.

---

## 6. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Waktu habis di Track A | P09 tidak selesai | Track A dipotong ke K1, K2, K5, K6 (yang paling menentukan) |
| Test tidak bisa dijalankan dari WSL (`rolldown` binding Windows) | Checkpoint angka tidak terverifikasi | Jalankan dari sisi Windows, catat angka nyata sebelum jadi target |
| Modul dosen tetap harus dikumpulkan apa adanya | Dua versi dokumen | Modul ringkas jadi pendamping, bukan pengganti modul resmi |
| Terlalu banyak berkas contoh menumpuk | Proyek kotor | Semua di `app/konsep` + `components/konsep`, dihapus setelah checkpoint |

---

## 7. Langkah berikutnya

Mulai dari diagnostik 8 soal (10 menit) untuk tahu konsep mana yang sudah berlubang, supaya K1-K4 bisa dilewati kalau ternyata aman. Setelah itu K1.
