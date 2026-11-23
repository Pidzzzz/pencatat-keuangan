import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { ringkasanSaldo, type RingkasanSaldo } from '../lib/saldo'
import type { DanaMasuk, Pengaturan, Pengeluaran } from '../types'

export interface DataKeuangan {
  pengaturan: Pengaturan | undefined
  pengeluaran: Pengeluaran[]
  danaMasuk: DanaMasuk[]
  siap: boolean
  ringkasan: RingkasanSaldo | null
}

export function useData(): DataKeuangan {
  const pengaturan = useLiveQuery(() => db.pengaturan.get('app'), [])
  const pengeluaran = useLiveQuery(() => db.pengeluaran.toArray(), [])
  const danaMasuk = useLiveQuery(() => db.danaMasuk.toArray(), [])

  const siap = Boolean(pengaturan) && pengeluaran !== undefined && danaMasuk !== undefined
  const ringkasan =
    pengaturan && pengeluaran && danaMasuk
      ? ringkasanSaldo(
          pengaturan.saldoAwal,
          pengeluaran,
          danaMasuk,
          pengaturan.batasPeringatan
        )
      : null

  return {
    pengaturan,
    pengeluaran: pengeluaran ?? [],
    danaMasuk: danaMasuk ?? [],
    siap,
    ringkasan
  }
}
