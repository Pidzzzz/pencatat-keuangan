import { db } from '../db'
import type { JenisTransaksi } from '../types'

export async function hapusTransaksi(jenis: JenisTransaksi, id: number): Promise<void> {
  if (jenis === 'pengeluaran') await db.pengeluaran.delete(id)
  else await db.danaMasuk.delete(id)
}

/** Hapus semua transaksi; master data, saldo awal, dan pengaturan tetap. */
export async function hapusSemuaTransaksi(): Promise<void> {
  await db.transaction('rw', db.pengeluaran, db.danaMasuk, async () => {
    await db.pengeluaran.clear()
    await db.danaMasuk.clear()
  })
}

export async function hapusBanyakTransaksi(
  baris: { jenis: JenisTransaksi; id: number }[]
): Promise<void> {
  const keluar = baris.filter((x) => x.jenis === 'pengeluaran').map((x) => x.id)
  const masuk = baris.filter((x) => x.jenis === 'dana-masuk').map((x) => x.id)
  await db.transaction('rw', db.pengeluaran, db.danaMasuk, async () => {
    if (keluar.length) await db.pengeluaran.bulkDelete(keluar)
    if (masuk.length) await db.danaMasuk.bulkDelete(masuk)
  })
}
