/** Format rupiah tampilan: `Rp 1.000.000`, negatif `-Rp 60.000`. */
export function formatRupiah(nilai: number): string {
  const bulat = Math.round(nilai)
  const tanda = bulat < 0 ? '-' : ''
  return `${tanda}Rp ${Math.abs(bulat).toLocaleString('id-ID')}`
}

/** Ambil angka dari ketikan bebas: `Rp 1.000.000` -> 1000000. */
export function angkaDariInput(teks: string): number {
  const angka = Number(String(teks).replace(/\D/g, ''))
  return Number.isFinite(angka) ? angka : 0
}

/** Angka polos untuk blok salin: tanpa Rp dan tanpa pemisah ribuan. */
export function angkaPolos(nilai: number): string {
  return String(Math.round(nilai))
}

/** Angka ringkas untuk kartu: `2.450.000` -> `2,45jt`, `625.000` -> `625rb`. */
export function formatRingkas(nilai: number): string {
  if (Math.abs(nilai) >= 1_000_000) {
    return `${(nilai / 1_000_000).toFixed(2).replace('.', ',')}jt`
  }
  if (Math.abs(nilai) >= 1_000) return `${Math.round(nilai / 1_000)}rb`
  return String(Math.round(nilai))
}
