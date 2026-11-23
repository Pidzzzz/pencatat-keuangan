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
