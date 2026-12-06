# DESIGN — Pencatat Keuangan

> **Status:** bagian token dan tipografi di bawah adalah tema terang lama. Tema aktif sekarang adalah dark obsidian + lime/mint/violet; sumber kebenaran token ada di `src/index.css`.

Sumber: prototipe `prototipe.html` (3 layar) + PRD v0.4. Dokumen ini mengunci bahasa visualnya; layar yang belum ada di prototipe (Pengaturan & Master Data) mengikuti bahasa komponen yang sama.

## 1. Prinsip Visual

- **Solid, tanpa gradasi, tanpa glow.** Satu-satunya bayangan yang boleh ada adalah pemisah halus antarlapis kartu — prototipe memakai bayangan hanya pada bingkai HP, itu bukan bagian aplikasi.
- **Satu elemen gelap sebagai jangkar**: kartu saldo berwarna tinta gelap di atas latar terang. Seluruh layar lain terang. Kartu gelap kedua tidak dibuat.
- **Warna status membawa arti**, bukan hiasan: hijau = aman, kuning = hampir minus, merah = minus. Warna ini hanya muncul pada lencana status, bilah catatan, dan angka saldo setelah transaksi.
- **Krem + tan adalah warna aksi**: tombol utama dan pilihan yang sedang aktif selalu krem berbatas tan. Hijau aksen dipakai hemat: tab aktif, garis bawah kolom jumlah, angka dana masuk, kotak centang.
- Mobile-first; kolom aplikasi maksimal selebar ponsel, di desktop tampil sebagai kolom tengah di atas latar netral.

## 2. Token Warna

| Token | Nilai | Pemakaian |
|-------|-------|-----------|
| `--ink` | #0F1A17 | Teks utama; latar kartu saldo |
| `--mut` | #5B6764 | Teks sekunder, label, tab nonaktif |
| `--bg` | #F4F6F5 | Latar aplikasi dan bilah bawah |
| `--line` | #DDE3E0 | Garis tepi kartu dan bilah |
| `--acc` | #0B7A5C | Aksen hijau: tab aktif, garis jumlah, dana masuk |
| `--cream` | #F3E7C9 | Latar tombol utama, chip/segmen terpilih, FAB |
| `--tan` | #C8B07A | Garis tepi elemen krem (1,5px) |
| `--exp` | #C2410C | Angka pengeluaran di daftar |
| fokus | #1D6FD8 | Cincin fokus `:focus-visible` (3px, offset 2px) |

Status:

| Status | Lencana (latar/teks) | Bilah catatan (latar/teks) |
|--------|----------------------|----------------------------|
| Aman | #BBF7D0 / #14532D | #DCFCE7 / #14532D |
| Hampir minus | #FDE68A / #78350F | #FEF3C7 / #78350F |
| Minus | #FECACA / #7F1D1D | #FEE2E2 / #7F1D1D |

Di dalam kartu saldo gelap: teks redup #C9D3CF; rel batang rgba(255,255,255,0.18); isi batang #FBBF24; nilai dana masuk #6EE7B7; nilai pengeluaran #FDBA74.

## 3. Tipografi

- Keluarga: **Inter** (400/500/600/700), fallback system-ui. Angka memakai format id-ID (`Rp 1.000.000`).
- Judul layar: 26px/700. Judul layar formulir: 22px/700. Judul bagian: 16px/700.
- Isi: 15px. Teks pendukung: 14px `--mut`. Kecil: 13px. Mikro: 12px.
- Angka saldo di kartu: 36px/700. Kolom jumlah pada formulir: 34px/700.
- Pratinjau blok salin: monospace sistem 12px (satu-satunya tempat monospace dipakai).

## 4. Tata Letak

- Padding sisi 20px; jarak atas layar 24px.
- **Navigasi bawah**: tinggi 72px, latar putih, garis atas `--line`; 3 tab (Beranda, Transaksi, Salin) berupa ikon garis 22px + label 12px/600; tab aktif berwarna `--acc`, lainnya `--mut`.
- **FAB +**: lingkaran 56px krem berbatas tan, ikon plus tinta, posisi kanan 20px dan 88px dari bawah (di atas navigasi); ada di Beranda dan Transaksi.
- **Bilah bawah formulir/salin**: latar `--bg`, garis atas `--line`, padding 12px 20px 20px; memuat tombol utama dan, pada formulir, baris "Saldo setelah ini".
- Radius: kartu saldo 20px; kartu blok 16px; tombol utama 16px; tombol sekunder & kolom isian 12px; segmen 14px (tombol dalamnya 10px); chip 22px (pil); lencana status 12px; batang kemajuan 4px.

## 5. Komponen

- **Tombol utama**: krem, batas tan 1,5px, radius 16px, tinggi min 52px, teks tinta 16px/700. Dipakai untuk Simpan, Sudah ditempel, dan aksi utama lain. Keadaan nonaktif: opacity 0,5.
- **Tombol sekunder**: transparan, batas tinta 1px, radius 12px, tinggi min 44px, teks 14px/600. Dipakai per blok salin ("Salin blok 1", dst.) dan berubah teks menjadi "Tersalin" sesaat setelah menyalin.
- **Chip pilihan/filter**: pil putih, batas #CBD5D0 1px, tinggi min 44px, teks 13px/600. Terpilih: latar krem, batas tan 1,5px, teks 700.
- **Segmen jenis transaksi** (Pengeluaran | Dana masuk): rel #E3E8E5 radius 14px padding 4px; pilihan aktif krem berbatas tan, teks 15px/700; nonaktif 600.
- **Kolom isian**: putih, batas #CBD5D0, radius 12px, tinggi min 48px, teks 15px/500. Label di atasnya 13px/600 `--mut`, jarak 14px antargrup.
- **Kolom jumlah**: tanpa kotak — teks 34px/700 dengan garis bawah `--acc` 2px. Mengetik langsung memformat ke `Rp …`.
- **Kotak centang reimburse**: 24px, `accent-color` `--acc`, label 15px/500.
- **Kartu saldo** (gelap): radius 20px, padding 20px. Isi berurutan: baris label "Sisa saldo saat ini" + lencana status; angka 36px; batang kemajuan 8px + keterangan "% dana sudah terpakai" 12px; dua kolom Dana masuk (hijau muda) dan Pengeluaran (jingga muda).
- **Bilah catatan status**: radius 12px, padding 12px 14px, teks 13px/500, warna mengikuti tabel status. Muncul di Beranda di bawah kartu dan di bilah formulir saat ada peringatan.
- **Baris transaksi**: padding 12px atas-bawah, pemisah #E3E8E5. Kiri: judul 15px tebal + keterangan kecil 13px `--mut` (Company · Kategori · status reimburse, atau Dana masuk · Metode). Kanan: jumlah 15px/700, pengeluaran `--exp` dengan tanda −, dana masuk `--acc` dengan tanda +.
- **Kartu blok salin**: putih, batas `--line`, radius 16px, padding 14px 16px. Kepala: nama blok 15px tebal + jumlah baris; subjudul kolom 13px `--mut`; strip pratinjau monospace di atas latar `--bg` radius 8px (satu baris, terpotong elipsis).

## 6. Layar

1. **Beranda** — kepala: nama bulan berjalan (14px `--mut`) + judul "Sisa saldo". Kartu saldo, bilah catatan status, bagian "Transaksi terbaru" (4 entri gabungan pengeluaran & dana masuk, terbaru dulu). FAB + navigasi.
2. **Transaksi** — judul "Transaksi"; baris chip filter Company (Semua + daftar Company). Filter PRD lainnya (bulan, kategori, status reimburse) memakai baris chip yang sama di bawahnya bila aktif dipakai. Daftar baris transaksi; keadaan kosong berupa teks pendukung.
3. **Catat transaksi** — judul 22px + tombol "Batal" (teks `--mut`) di kepala. Segmen jenis; kolom Tanggal; kolom Jumlah besar; chip Company; chip Kategori; Keterangan; dua kolom foto: Nama foto dan Tautan Drive (keduanya opsional, pada formulir dana masuk menjadi Nama bukti + Tautan bukti); kotak centang "Sudah direimburse" (hanya pengeluaran). Master kategori berisi 11 kategori asli sheet *Summary*: ATK, BENSIN, UPAH HELPER, KONSUMSI, SEWA MOTOR, TRANSPORTASI, SEWA KOSAN, KIRIM PERANGKAT, PENGINAPAN, LAIN-LAIN, SERVICE MOTOR. Master Company: MSP, EFTON, IPT, PIM, TELENET. Tidak ada pilihan Dana dari. Bilah bawah: baris "Saldo setelah ini" (jumlah + lencana status), bilah peringatan bila minus, tombol Simpan. Bila simpan membuat minus: tombol berubah menjadi "Tetap simpan (saldo minus)" dan peringatan tampil — simpan kedua yang mengonfirmasi.
4. **Salin ke Excel** — judul + ringkasan jumlah baris belum disalin. Dua kartu blok: Blok 1 · Pengeluaran (B–H) dan Blok 2 · Dana masuk (L–P), masing-masing dengan tombol salin. Tombol sekunder "Unduh .xlsx" di bilah bawah membuat berkas baru. Catatan kaki 12px `--mut`: kolom A, I, J berisi rumus dan kolom K selalu kosong. Bilah bawah: tombol utama "Sudah ditempel" (nonaktif bila tidak ada yang tertunda).
5. **Pengaturan & Master data** (belum di prototipe — ikuti bahasa yang sama) — daftar bagian memakai baris transaksi tanpa jumlah: Saldo awal & Batas peringatan (kolom isian angka), daftar Company/Kategori (chip atau baris dengan tambah/hapus memakai tombol sekunder), Ekspor JSON dan Impor JSON (tombol sekunder), semua di atas latar dan token yang sama. Tanpa kartu gelap tambahan.

## 7. Aturan

- Tidak ada gradasi, tidak ada glow, tidak ada ikon selain ikon garis (stroke 2px, ujung membulat) untuk Beranda, Transaksi, Salin, dan Plus.
- Sasaran sentuh minimal 44px.
- Status tidak pernah disampaikan hanya lewat warna: selalu ada teks status ("Aman", "Hampir minus", "Minus").
- Angka rupiah selalu format id-ID dengan pemisah ribuan titik; di blok salin angka polos tanpa format.
- Fokus keyboard selalu terlihat (cincin #1D6FD8).
