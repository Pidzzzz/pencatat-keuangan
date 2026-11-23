import type { DanaMasuk, FormatTanggal, Pengeluaran } from '../types'
import { tanggalTempel } from './tanggal'
import { angkaPolos } from './uang'

/** Buang tab dan baris baru agar satu sel tetap satu sel. */
export function bersihkan(teks?: string): string {
  return String(teks ?? '')
    .replace(/[\t\r\n]+/g, ' ')
    .trim()
}

/** Argumen rumus Excel tidak boleh mengandung kutip ganda atau tab. */
function argRumus(teks?: string): string {
  return bersihkan(teks).replace(/"/g, '')
}

/**
 * Sel foto struk / bukti transfer.
 * Ada tautan -> rumus HYPERLINK (pemisah titik koma, Excel Indonesia).
 * Hanya nama -> nama polos. Kosong -> sel kosong.
 */
export function selHyperlink(nama?: string, url?: string): string {
  const namaBersih = argRumus(nama)
  const urlBersih = argRumus(url)
  if (!namaBersih && !urlBersih) return ''
  if (!urlBersih) return namaBersih
  return `=HYPERLINK("${urlBersih}";"${namaBersih || urlBersih}")`
}

export function urutUntukTempel<T extends { tanggal: string; dibuatPada: number }>(list: T[]): T[] {
  return [...list].sort(
    (a, b) => a.tanggal.localeCompare(b.tanggal) || a.dibuatPada - b.dibuatPada
  )
}

/** Himpunan baris yang dipakai bersama oleh blok salin dan ekspor .xlsx. */
export function ambilTertunda(pengeluaran: Pengeluaran[], danaMasuk: DanaMasuk[]) {
  return {
    pengeluaran: pengeluaran.filter((x) => !x.sudahDisalin),
    danaMasuk: danaMasuk.filter((x) => !x.sudahDisalin)
  }
}

/** Blok 1: kolom B sampai H. */
export function blokPengeluaran(list: Pengeluaran[], format: FormatTanggal): string {
  return urutUntukTempel(list)
    .map((x) =>
      [
        tanggalTempel(x.tanggal, format),
        angkaPolos(x.jumlah),
        bersihkan(x.company),
        bersihkan(x.kategori),
        bersihkan(x.keterangan),
        selHyperlink(x.fotoNama, x.fotoUrl),
        x.statusReimburse ? 'TRUE' : 'FALSE'
      ].join('\t')
    )
    .join('\n')
}

/** Blok 2: kolom L sampai P. */
export function blokDanaMasuk(list: DanaMasuk[], format: FormatTanggal): string {
  return urutUntukTempel(list)
    .map((x) =>
      [
        tanggalTempel(x.tanggal, format),
        angkaPolos(x.jumlah),
        bersihkan(x.keterangan),
        selHyperlink(x.buktiNama, x.buktiUrl),
        x.metode
      ].join('\t')
    )
    .join('\n')
}
