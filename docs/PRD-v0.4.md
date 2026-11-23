# PRD — Pencatat Keuangan

Versi 0.4 · 23 November 2026 · Status: Keputusan terkunci, siap dibangun

Perubahan dari v0.3: **ekspor berkas .xlsx baru** berformat sheet *Transaksi Rafli* masuk lingkup (SheetJS dimuat malas, hanya untuk membuat berkas baru; berkas master tidak pernah diubah aplikasi); **Dana dari, Blok 2, dan master sumber dana dihapus**; kolom K tetap ada di tata letak tetapi selalu kosong. Tanggal ekspor berupa tanggal Excel asli dan sel foto/bukti berupa hyperlink asli.

## 1. Ringkasan

Pencatat Keuangan adalah aplikasi web statis untuk mencatat **pengeluaran operasional** dan **dana masuk**, dengan satu tujuan utama: **menjaga sisa saldo agar tidak minus**. Data tersimpan di browser (IndexedDB), tanpa server, tanpa akun, tanpa API key. Aplikasi **tidak pernah membaca atau mengubah berkas master Excel**; ia menyiapkan baris data yang siap **disalin dan ditempel manual** ke sheet *Transaksi Rafli*, dan dapat membuat **berkas .xlsx baru** berformat sama untuk diperiksa lalu ditempel ke master. Bentuk akhir yang dipakai pengguna adalah **.apk** (PWA yang dikemas sebagai aplikasi Android), di samping versi webnya.

## 2. Masalah dan Tujuan

**Masalah**

- Pengeluaran lapangan (konsumsi, bensin, ATK, dan lain-lain) sering dicatat terlambat, sehingga sisa dana tidak terlihat sampai saldo sudah minus.
- Menyalin catatan ke Excel secara manual rawan salah kolom dan salah format.

**Tujuan**

- Sisa saldo selalu terlihat di layar utama.
- Peringatan muncul **sebelum** saldo menjadi minus.
- Mencatat satu pengeluaran dalam kurang dari 10 detik.
- Baris hasil salinan cocok dengan kolom di sheet *Transaksi Rafli* tanpa merusak rumus.

## 3. Prinsip Produk

1. **Pengingat dulu, laporan belakangan**: layar utama menampilkan sisa saldo dan statusnya.
2. **Gratis dan statis**: HTML/JS, di-host di GitHub Pages; tanpa biaya dan tanpa kartu di seluruh rantai deploy.
3. **Offline-first**: semua fitur inti berfungsi tanpa internet (PWA).
4. **Tidak mengutak-atik berkas master**: hasil berupa teks tab-separated untuk ditempel manual dan/atau berkas .xlsx baru; berkas master tidak pernah dibaca atau ditulis aplikasi.
5. **Data milik pengguna**: cadangan JSON kapan saja.

## 4. Lingkup Fitur

### MVP (wajib)

| ID | Fitur | Deskripsi |
|----|-------|-----------|
| F1 | Catat pengeluaran | Tanggal, jumlah, Company, kategori, keterangan, status reimburse, foto struk sebagai nama + tautan Google Drive (opsional) |
| F2 | Catat dana masuk | Tanggal, jumlah, keterangan, metode (TRANSFER atau CASH), bukti transfer sebagai nama + tautan Google Drive (opsional) |
| F3 | Sisa saldo dan peringatan | Saldo = saldo awal + total dana masuk − total pengeluaran; status Aman, Hampir minus, atau Minus |
| F4 | Daftar dan filter | Filter per bulan, Company, kategori, status reimburse; ubah dan hapus |
| F5 | Salin dan ekspor | Teks siap tempel per blok kolom (B–H dan L–P) serta berkas .xlsx baru; hanya baris yang belum ditandai "sudah disalin" |
| F6 | Master data | Daftar Company dan kategori, diisi awal dari template |
| F7 | Cadangan dan PWA | Ekspor dan impor JSON; dapat dipasang dan berjalan offline |

### Setelah MVP

- Ringkasan per kategori dan per Company, mirip sheet Summary.
- Tandai reimburse massal.
- Pengingat harian untuk mencatat pengeluaran.

### Di luar lingkup

- Mengubah berkas .xlsx master, impor .xlsx, slicer, pivot table.
- Akun pengguna, sinkronisasi cloud, integrasi bank, scan struk berbasis AI.
- Menyimpan berkas foto di dalam aplikasi (foto fisik selalu di Google Drive).

## 5. Aturan Saldo dan Peringatan

Sisa saldo dihitung dari saldo awal ditambah semua dana masuk dikurangi semua pengeluaran.

- **Saldo awal flat Rp 1.000.000** (dana operasional baru; siklus aplikasi mulai bersih dari angka ini, bukan dari sisa Excel lama). Tetap dapat diubah di Pengaturan bila pola dana berubah.
- **Batas peringatan Rp 100.000** dan dapat diubah pengguna.

| Status | Kondisi | Tampilan |
|--------|---------|----------|
| Aman | Sisa saldo di atas batas peringatan | Hijau |
| Hampir minus | Sisa saldo antara 0 dan batas peringatan | Kuning, dengan teks peringatan |
| Minus | Sisa saldo di bawah 0 | Merah, dengan jumlah kekurangan |

- Saat menyimpan pengeluaran yang membuat saldo **minus**, aplikasi meminta konfirmasi dengan menampilkan saldo setelah transaksi.

## 6. Salin ke Excel (Sheet Transaksi Rafli)

Data mulai di baris 5. Kolom A (nomor), I (Tahun), dan J (Bulan) berisi rumus di template, jadi **tidak boleh tertimpa**. Karena itu hasil salinan teks dibagi menjadi dua blok terpisah:

| Blok | Kolom di template | Isi |
|------|-------------------|-----|
| 1. Pengeluaran | B sampai H | Tanggal, Jumlah, Company, Kategori, Keterangan, Foto Struk, Status Reimbust |
| 2. Dana masuk | L sampai P | Tanggal, Jumlah, Keterangan, Bukti Transfer, Metode |

Kolom K (Dana dari) tetap ada di tata letak, tetapi **selalu kosong** dan tidak lagi disalin sebagai blok.

**Foto struk dan bukti transfer (kolom G dan O)** — format asli di sheet adalah nama yang bisa diklik menuju Google Drive. Teks tempel biasa tidak dapat membawa hyperlink, jadi:

- Bila ada tautan Drive, sel dikeluarkan sebagai rumus: `=HYPERLINK("tautan";"nama foto")` (pemisah titik koma, sesuai Excel berbahasa Indonesia). Ditempel, hasilnya identik dengan format sekarang.
- Bila hanya ada nama tanpa tautan, dikeluarkan nama polos.
- Bila kosong, sel kosong.
- Nama dan tautan dibersihkan dari tanda kutip ganda dan tab sebelum dimasukkan ke rumus.

**Aturan lain**

- Format teks tab-separated tanpa baris judul; jumlah berupa angka tanpa "Rp" dan tanpa pemisah ribuan.
- Tanggal diformat agar dikenali Excel; kategori ditulis huruf besar sesuai sheet *List*.
- Status reimburse ditulis TRUE atau FALSE.
- Tempel di baris kosong pertama; setelah itu pengguna menekan "Sudah ditempel" agar baris tersebut tidak ikut disalin lagi.

### 6.1 Ekspor berkas .xlsx (baru di v0.4)

- Tombol **Unduh .xlsx** di layar Salin memakai himpunan baris yang sama dengan blok salin: hanya baris yang belum ditandai "sudah ditempel".
- Berkas hasil adalah **berkas baru** bernama `pencatat-keuangan-YYYYMMDD.xlsx` dengan satu sheet bernama **Transaksi Rafli**. Berkas master tidak pernah dibuka, dibaca, atau ditulis aplikasi.
- Tata letak meniru template: baris 2 memuat judul "Pengeluaran" (B2) dan "Dana Masuk" (L2); baris 3 memuat SUBTOTAL kolom C dan M; baris 4 adalah kepala kolom A–P yang disalin persis dari template (A4 kosong); data mulai baris 5.
- Pengeluaran dan dana masuk berjalan sejajar: pengeluaran menempati B–H, dana masuk menempati L–P pada baris yang sama.
- Isi sel: **A** nomor urut angka; **B/L** tanggal Excel asli berformat tampilan `d-mmm-yyyy`; **C/M** jumlah angka berformat `Rp`; **D** Company; **E** Kategori; **F/N** Keterangan; **G/O** sel hyperlink asli (teks = nama, target = tautan Drive; nama polos bila tanpa tautan; kosong bila tidak ada); **H** boolean TRUE/FALSE; **I** rumus `=YEAR(B<baris>)`; **J** rumus `=MONTH(B<baris>)`; **K** kosong; **P** Metode.
- Mengunduh **tidak menandai** baris. Hanya tombol "Sudah ditempel" yang menjadi penanda, sama seperti alur salin teks.
- Pustaka SheetJS (`xlsx`) dimuat **malas** (dynamic import) hanya saat tombol ditekan, sehingga ukuran bundel awal tidak bertambah.
- Catatan lama yang masih memiliki `danaDari` tetap terbaca; bidang itu diabaikan dan tidak ditulis lagi.

## 7. Model Data

- **Pengeluaran**: id, tanggal, jumlah (bilangan bulat rupiah), company, kategori, keterangan, fotoNama, fotoUrl, statusReimburse, sudahDisalin. Catatan lama boleh tidak memiliki kunci opsional; `danaDari` lama diabaikan.
- **Dana masuk**: id, tanggal, jumlah, keterangan, buktiNama, buktiUrl, metode, sudahDisalin.
- **Master data**: daftar Company dan kategori.
- **Pengaturan**: saldoAwal (bawaan 1000000), batasPeringatan (bawaan 100000), formatTanggal tempel (`iso` atau `dmy`).

## 8. Arsitektur dan Deploy

- Frontend: React + Vite (atau HTML/JS biasa).
- Penyimpanan: IndexedDB melalui Dexie.
- Salin: Clipboard API (butuh HTTPS, tersedia di GitHub Pages) dengan cadangan berupa kotak teks yang dapat dipilih.
- Ekspor .xlsx: **SheetJS (`xlsx`) via npm**, dimuat malas hanya saat tombol Unduh ditekan, hanya untuk membuat berkas baru. Tidak ada pembacaan berkas master.
- **Rantai deploy (seluruhnya gratis, tanpa kartu):**
  1. Hosting PWA di **GitHub Pages** (repo publik), termasuk berkas `.nojekyll` dan `.well-known/assetlinks.json` untuk bukti kepemilikan TWA.
  2. Kemas menjadi paket Android (**APK + AAB bertanda tangan**) lewat **PWABuilder** (pwabuilder.com). **Keystore hasil unduhan wajib disimpan aman** — hilang berarti tidak bisa memperbarui aplikasi dengan identitas yang sama.
  3. Distribusi berkas .apk lewat **GitHub Releases** pada repo yang sama; pengguna memasang langsung di HP.
- Play Store **bukan** bagian dari rencana (akun developer $25 sekali bayar); AAB dari PWABuilder sudah siap bila suatu hari dipilih.
- Karena APK adalah TWA atas PWA yang live, memperbarui versi web di Pages otomatis memperbarui tampilan APK tanpa build ulang.
- Service worker untuk cache offline.

## 9. Persyaratan Non-Fungsional

- Mobile-first, tetap nyaman di desktop.
- Bahasa Indonesia; angka dan tanggal sesuai lokal Indonesia.
- Tidak ada data yang dikirim ke server mana pun.
- Muat awal di bawah 2 detik pada koneksi seluler biasa; SheetJS tidak ikut bundel awal karena dimuat malas.

## 10. Metrik Keberhasilan

- Waktu mencatat satu pengeluaran di bawah 10 detik.
- Peringatan selalu muncul sebelum saldo menjadi minus.
- Uji tempel 20 baris: tidak ada kolom bergeser, tidak ada rumus tertimpa, dan sel foto yang bertautan dapat diklik membuka Drive.
- Uji ekspor .xlsx: sheet dan kepala kolom sama dengan template, tanggal terbaca sebagai tanggal Excel, hyperlink G/O membuka Drive, kolom K kosong, baris bertanda tidak ikut.

## 11. Risiko dan Mitigasi

| Risiko | Mitigasi |
|--------|----------|
| Rumus Tahun dan Bulan tertimpa saat menempel | Hasil dibagi per blok dan melewati kolom A, I, J |
| Baris tertempel dua kali | Penanda "sudah disalin" per baris |
| Data hilang karena browser dibersihkan | Pengingat cadangan JSON berkala |
| Kolom template berubah | Pemetaan kolom disimpan di satu tempat dan mudah diubah |
| Keystore PWABuilder hilang | Simpan keystore + kata sandinya di tempat aman di luar repo sejak unduhan pertama |
| Rumus HYPERLINK bergantung lokal Excel | Pemisah titik koma untuk Excel berbahasa Indonesia; dicatat sebagai asumsi dan diuji pada uji tempel |
| Tautan Drive berubah atau berkas dipindah | Nama foto tetap terbaca sebagai teks; tautan dapat diubah lewat fitur Ubah |
| Bundel awal membengkak karena pustaka Excel | SheetJS dimuat malas hanya saat tombol Unduh .xlsx ditekan |
| Aplikasi tanpa sengaja menyentuh berkas master | Ekspor selalu membuat berkas baru dengan nama bertanggal; tidak ada jalur buka/simpan berkas master |

## 12. Rencana Rilis

1. **Minggu 1**: F1 sampai F4 (catat, saldo, peringatan, daftar).
2. **Minggu 2**: F5 sampai F7 (salin teks, ekspor .xlsx, master data, cadangan, PWA) dan deploy + pengemasan APK.

## 13. Keputusan Terkunci (menjawab pertanyaan terbuka v0.2)

- Saldo awal: **flat Rp 1.000.000**, bukan sisa Excel (pengguna baru menerima dana operasional baru).
- Batas peringatan: **Rp 100.000**.
- Foto struk dan bukti transfer: **nama + tautan Google Drive**; foto fisik tidak disimpan di aplikasi; penyalinan memakai rumus HYPERLINK.
- Deploy: **GitHub Pages → PWABuilder → GitHub Releases** (Rp 0); Play Store di luar rencana.
- **(23 Nov 2026) Ekspor .xlsx**: aplikasi boleh membuat **berkas baru** berformat *Transaksi Rafli* memakai SheetJS yang dimuat malas; berkas master tetap tidak pernah dibaca atau diubah. Mengunduh tidak menandai baris.
- **(23 Nov 2026) Dana dari dihapus**: pilihan Dana dari, master sumber dana, dan Blok 2 dihapus. Kolom K tetap ada di tata letak dan selalu kosong. Catatan lama yang memiliki `danaDari` tetap terbaca tanpa galat.
