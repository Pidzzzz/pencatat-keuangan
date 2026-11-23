import type { FormatTanggal } from '../types'

const dua = (n: number) => String(n).padStart(2, '0')

export function isoDariDate(d: Date): string {
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`
}

export function hariIni(): string {
  return isoDariDate(new Date())
}

export function dateDariIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y || 1970, (m || 1) - 1, d || 1)
}

export function bulanKey(iso: string): string {
  return iso.slice(0, 7)
}

export function labelBulan(key: string, gaya: 'long' | 'short' = 'long'): string {
  const [y, m] = key.split('-').map(Number)
  if (!y || !m) return key
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', {
    month: gaya,
    year: 'numeric'
  })
}

export function labelBulanSekarang(gaya: 'long' | 'short' = 'long'): string {
  return labelBulan(bulanKey(hariIni()), gaya)
}

/**
 * Tanggal untuk ditempel ke Excel.
 * ISO `2026-11-23` aman dikenali Excel lintas lokal. `dmy` untuk Excel Indonesia.
 */
export function tanggalTempel(iso: string, format: FormatTanggal): string {
  if (format === 'iso') return iso
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

/** Selisih hari penuh dari tanggal ISO lama ke hari ini. */
export function selisihHari(tanggalIso: string): number {
  const lalu = dateDariIso(tanggalIso.slice(0, 10)).getTime()
  const kini = dateDariIso(hariIni()).getTime()
  return Math.max(0, Math.round((kini - lalu) / 86_400_000))
}
