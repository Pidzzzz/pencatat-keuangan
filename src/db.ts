import Dexie, { type Table } from 'dexie'
import type { DanaMasuk, MasterData, Pengaturan, Pengeluaran } from './types'

export const MASTER_BAWAAN: MasterData = {
  company: ['MSP', 'EFTON', 'IPT', 'PIM', 'TELENET'],
  kategori: [
    'ATK',
    'BENSIN',
    'UPAH HELPER',
    'KONSUMSI',
    'SEWA MOTOR',
    'TRANSPORTASI',
    'SEWA KOSAN',
    'KIRIM PERANGKAT',
    'PENGINAPAN',
    'LAIN-LAIN',
    'SERVICE MOTOR'
  ]
}

export const PENGATURAN_BAWAAN: Pengaturan = {
  key: 'app',
  saldoAwal: 1_000_000,
  batasPeringatan: 100_000,
  formatTanggal: 'iso',
  master: MASTER_BAWAAN,
  cadanganTerakhir: null
}

class KeuanganDB extends Dexie {
  pengeluaran!: Table<Pengeluaran, number>
  danaMasuk!: Table<DanaMasuk, number>
  pengaturan!: Table<Pengaturan, string>

  constructor() {
    super('pencatat-keuangan')
    this.version(1).stores({
      pengeluaran: '++id, tanggal, company, kategori, dibuatPada',
      danaMasuk: '++id, tanggal, metode, dibuatPada',
      pengaturan: 'key'
    })
  }
}

export const db = new KeuanganDB()

/** Pastikan baris pengaturan ada. Dipanggil sekali saat aplikasi dimuat. */
export async function pastikanPengaturan(): Promise<Pengaturan> {
  const ada = await db.pengaturan.get('app')
  if (ada) return ada
  await db.pengaturan.put(PENGATURAN_BAWAAN)
  return PENGATURAN_BAWAAN
}

export async function simpanPengaturan(patch: Partial<Omit<Pengaturan, 'key'>>): Promise<Pengaturan> {
  const kini = await pastikanPengaturan()
  const baru: Pengaturan = { ...kini, ...patch, key: 'app' }
  await db.pengaturan.put(baru)
  return baru
}
