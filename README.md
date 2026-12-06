# Pencatat Keuangan

**Live:** https://pidzzzz.github.io/pencatat-keuangan/

PWA statis untuk mencatat **pengeluaran operasional** dan **dana masuk**. Tujuan utamanya satu: sisa saldo selalu terlihat dan tidak pernah minus tanpa peringatan. Data tinggal di browser (IndexedDB), tanpa server, akun, atau API key. Selain menyalin teks, aplikasi bisa membuat **berkas .xlsx baru** berformat sheet *Transaksi Rafli*; berkas master tidak pernah dibaca atau diubah.

Dokumen acuan:

- `docs/PRD-v0.4.md` — kebutuhan dan keputusan yang dikunci
- `docs/DESIGN.md` — token warna, tipografi, komponen, layar

Berkas referensi lokal (prototipe dan template Excel) disimpan di `docs/reference/` dan **tidak diikutsertakan** ke repo publik; folder itu diabaikan git.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # uji saldo, format salin, cadangan, ekspor .xlsx, kontrak layar
npm run build      # tsc + vite build (dist/)
npm run preview    # cek hasil build
npm run cek:live   # cek aset situs live (index, manifest, service worker, semua aset)
```

Stack: React + TypeScript + Vite, Dexie (IndexedDB), CSS variable sesuai DESIGN.md, `vite-plugin-pwa` untuk service worker, Plus Jakarta Sans di-self-host lewat `@fontsource/plus-jakarta-sans`. Ekspor .xlsx memakai SheetJS (`xlsx`) yang dimuat malas hanya saat dibutuhkan.

## Struktur

```
src/
  screens/      Beranda, Transaksi, FormTransaksi, Salin, Pengaturan
  components/   Kartu saldo, lencana status, chip, segmen, navigasi, FAB
  lib/          saldo, format uang/tanggal, blok salin, cadangan JSON, router
  db.ts         skema Dexie + master data bawaan + pengaturan
  hooks/        data live (useLiveQuery), pesan sementara
public/         ikon PWA, favicon, .nojekyll, .well-known/assetlinks.json
```

## Saldo dan peringatan

- Saldo = **saldo awal + semua dana masuk − semua pengeluaran**.
- Saldo awal bawaan **Rp 1.000.000**, batas peringatan **Rp 100.000**; keduanya bisa diubah di Pengaturan.
- Status: **Aman** (di atas batas), **Hampir minus** (0 sampai batas), **Minus** (di bawah 0).
- Menyimpan pengeluaran yang membuat saldo minus memerlukan dua tekanan: tombol berubah menjadi “Tetap simpan (saldo minus)”.

## Salin dan ekspor ke Excel (sheet *Transaksi Rafli*)

Data mulai baris 5. Kolom **A** (nomor), **I** (`=YEAR`), dan **J** (`=MONTH`) berisi rumus, dan kolom **K** (Dana dari) tetap ada tetapi selalu kosong. Salinan teks dibagi menjadi dua blok:

| Blok | Kolom | Isi |
|------|-------|-----|
| 1 | B–H | Tanggal, Jumlah, Company, Kategori, Keterangan, Foto Struk, Status Reimbust |
| 2 | L–P | Tanggal, Jumlah, Keterangan, Bukti Transfer, Metode |

Aturan keluaran teks:

- Tab-separated, tanpa baris judul. Angka polos tanpa `Rp` dan tanpa pemisah ribuan.
- Tanggal bawaan **ISO `2026-11-23`** (dikenali Excel lintas lokal). Opsi `dd/mm/yyyy` ada di Pengaturan untuk Excel berbahasa Indonesia.
- Sel foto/bukti dengan tautan menjadi rumus `=HYPERLINK("tautan";"nama")` — **titik koma**, asumsi Excel Indonesia. Tanpa tautan menjadi nama polos.
- Tanda kutip ganda dan tab dibuang dari argumen rumus.
- Hanya baris yang belum ditandai “sudah ditempel” yang ikut tersalin.

Langkah pakai: catat transaksi → buka **Salin** → salin blok 1 dan 2 → tempel ke baris kosong pertama di sheet (B dan L pada baris awal yang sama) → tekan **Sudah ditempel**. Jangan menambah transaksi baru di antara menyalin dan menandai, agar urutan baris tetap sejajar.

### Unduh .xlsx

- Tombol **Unduh .xlsx** di layar Salin membuat berkas **baru** `pencatat-keuangan-YYYYMMDD.xlsx` (satu sheet **Transaksi Rafli**). Berkas master tidak pernah dibuka, dibaca, atau diubah.
- Himpunan barisnya sama dengan blok salin: hanya yang belum ditandai. **Mengunduh tidak menandai** baris; hanya tombol “Sudah ditempel” yang menandai.
- Baris 2 memuat judul “Pengeluaran” (B2) dan “Dana Masuk” (L2); baris 3 SUBTOTAL kolom C dan M; baris 4 kepala kolom A–P persis template (A4 kosong); data mulai baris 5.
- Pengeluaran menempati B–H dan dana masuk L–P pada baris yang sama. **B/L** tanggal Excel asli, **C/M** angka, **G/O** hyperlink asli (teks nama, target Drive), **H** boolean, **I/J** rumus `=YEAR(B<baris>)` / `=MONTH(B<baris>)`, **K** kosong, **P** metode.
- SheetJS dimuat malas (dynamic import) saat tombol ditekan, jadi bundel awal tidak memuat pustaka Excel.

### Uji tempel dan ekspor (sebelum dipakai harian)

1. Uji di **salinan** file xlsx, bukan file asli.
2. Catat 20 pengeluaran uji (campur: ada/tanpa foto+tautan, ada/tanpa keterangan) dan beberapa dana masuk.
3. Salin kedua blok, tempel di B dan L baris awal yang sama, lalu periksa: kolom tidak bergeser, kolom A/I/J tetap rumus, tahun dan bulan terisi, sel foto bertautan bisa diklik membuka Drive.
4. Unduh **.xlsx**, buka berkasnya, bandingkan kepala baris 4 dengan template, klik satu hyperlink G/O, dan pastikan kolom K kosong serta baris bertanda tidak ikut.
5. Hapus baris uji dari Excel, dan hapus transaksinya dari aplikasi (Ubah → Hapus transaksi).

## Deploy GitHub Pages

Situs live: **https://pidzzzz.github.io/pencatat-keuangan/** — repo publik `Pidzzzz/pencatat-keuangan`, sumber Pages **branch `gh-pages`** (folder `/`).

```bash
npm run build
npx gh-pages -d dist
```

Build memakai base `/pencatat-keuangan/` (project site). Bila nama repo berbeda, ubah lewat env `VITE_BASE_PATH=/nama-repo/ npm run build`. `dist/` tidak di-commit ke `main` (diabaikan git); `.nojekyll` disalin dari `public/` agar GitHub Pages tidak memproses Jekyll.

## Langkah pemilik berikutnya (belum dikerjakan)

1. **PWABuilder**: buka [pwabuilder.com](https://www.pwabuilder.com), masukkan URL live, pilih Android, generate APK + AAB.
2. **Keystore**: unduh dan simpan signing key + kata sandinya **di luar repo**. Kalau hilang, aplikasi tidak bisa diperbarui dengan identitas yang sama.
3. **Assetlinks**: isi `public/.well-known/assetlinks.json` dengan `package_name` dan **SHA-256 fingerprint** dari PWABuilder, lalu deploy ulang. Verifikasi TWA mencari file itu di **root domain**; pada project site `username.github.io/pencatat-keuangan/` file tersebut tidak dibaca verifikasi Android. Untuk bilah alamat hilang sepenuhnya, host di repo `username.github.io` (base `/`) atau domain sendiri.
4. **Rilis**: unggah APK ke **GitHub Releases** repo yang sama. Pembaruan web di Pages otomatis terlihat di TWA tanpa build ulang, kecuali mengganti nama, ikon, atau package.

## Batasan

- Aplikasi tidak pernah membaca atau mengubah berkas `.xlsx` master. Ekspor selalu membuat berkas baru; impor `.xlsx` tidak ada.
- Tidak menyimpan berkas foto; hanya nama + tautan Google Drive.
- Tanpa akun, sinkronisasi cloud, atau integrasi bank.
- Rumus `HYPERLINK` memakai pemisah titik koma (Excel Indonesia). Jika Excel memakai koma, ubah di `src/lib/salin.ts`.
- Data terhapus bila pengguna membersihkan data browser; ekspor JSON secara berkala (aplikasi mengingatkan setelah 7 hari).
