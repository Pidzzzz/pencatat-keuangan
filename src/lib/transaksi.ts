import type { DanaMasuk, JenisTransaksi, Pengeluaran } from '../types'

export interface BarisTransaksi {
  kunci: string
  jenis: JenisTransaksi
  id: number
  tanggal: string
  dibuatPada: number
  jumlah: number
  judul: string
  sub: string
  company?: string
  kategori?: string
  statusReimburse?: boolean
}

export function gabungTransaksi(
  pengeluaran: Pengeluaran[],
  danaMasuk: DanaMasuk[]
): BarisTransaksi[] {
  const keluar: BarisTransaksi[] = pengeluaran.map((x) => ({
    kunci: `pengeluaran-${x.id}`,
    jenis: 'pengeluaran',
    id: x.id ?? 0,
    tanggal: x.tanggal,
    dibuatPada: x.dibuatPada,
    jumlah: x.jumlah,
    judul: x.keterangan || x.kategori || 'Pengeluaran',
    sub: `${x.company} · ${x.kategori} · ${x.statusReimburse ? 'sudah' : 'belum'} reimburse`,
    company: x.company,
    kategori: x.kategori,
    statusReimburse: x.statusReimburse
  }))

  const masuk: BarisTransaksi[] = danaMasuk.map((x) => ({
    kunci: `dana-masuk-${x.id}`,
    jenis: 'dana-masuk',
    id: x.id ?? 0,
    tanggal: x.tanggal,
    dibuatPada: x.dibuatPada,
    jumlah: x.jumlah,
    judul: x.keterangan || 'Dana masuk',
    sub: `Dana masuk · ${x.metode}`
  }))

  return [...keluar, ...masuk].sort(
    (a, b) => b.tanggal.localeCompare(a.tanggal) || b.dibuatPada - a.dibuatPada
  )
}

export function bulanTersedia(baris: BarisTransaksi[]): string[] {
  return [...new Set(baris.map((x) => x.tanggal.slice(0, 7)))].sort((a, b) => b.localeCompare(a))
}
