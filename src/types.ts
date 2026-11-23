export type JenisTransaksi = 'pengeluaran' | 'dana-masuk'
export type Metode = 'TRANSFER' | 'CASH'
export type FormatTanggal = 'iso' | 'dmy'

export interface Pengeluaran {
  id?: number
  tanggal: string
  jumlah: number
  company: string
  kategori: string
  /** Opsional: catatan lama boleh tidak memiliki kunci ini. */
  keterangan?: string
  fotoNama?: string
  fotoUrl?: string
  statusReimburse: boolean
  sudahDisalin: boolean
  dibuatPada: number
}

export interface DanaMasuk {
  id?: number
  tanggal: string
  jumlah: number
  keterangan?: string
  buktiNama?: string
  buktiUrl?: string
  metode: Metode
  sudahDisalin: boolean
  dibuatPada: number
}

export interface MasterData {
  company: string[]
  kategori: string[]
}

export interface Pengaturan {
  key: 'app'
  saldoAwal: number
  batasPeringatan: number
  formatTanggal: FormatTanggal
  master: MasterData
  cadanganTerakhir: string | null
}
