// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db'
import type { DanaMasuk, Pengeluaran } from '../types'
import { hapusBanyakTransaksi, hapusSemuaTransaksi, hapusTransaksi } from './hapus'

const pengeluaranUji: Pengeluaran = {
  tanggal: '2026-11-23',
  jumlah: 62_000,
  company: 'MSP',
  kategori: 'KONSUMSI',
  statusReimburse: false,
  sudahDisalin: false,
  dibuatPada: 1
}

const danaMasukUji: DanaMasuk = {
  tanggal: '2026-11-18',
  jumlah: 7_000_000,
  metode: 'TRANSFER',
  sudahDisalin: false,
  dibuatPada: 1
}

let idPengeluaran = 0
let idDanaMasuk = 0

beforeEach(async () => {
  await db.open()
  await db.pengeluaran.clear()
  await db.danaMasuk.clear()
  idPengeluaran = (await db.pengeluaran.add({ ...pengeluaranUji })) as number
  idDanaMasuk = (await db.danaMasuk.add({ ...danaMasukUji })) as number
})

describe('hapus transaksi', () => {
  it('hanya menghapus baris pada jenis yang diminta', async () => {
    await hapusTransaksi('pengeluaran', idPengeluaran)

    expect(await db.pengeluaran.count()).toBe(0)
    expect(await db.danaMasuk.count()).toBe(1)
  })

  it('menghapus dana masuk tanpa menyentuh pengeluaran', async () => {
    await hapusTransaksi('dana-masuk', idDanaMasuk)

    expect(await db.pengeluaran.count()).toBe(1)
    expect(await db.danaMasuk.count()).toBe(0)
  })

  it('menghapus banyak baris campuran tanpa menyentuh yang tidak dipilih', async () => {
    const idSisa = (await db.pengeluaran.add({ ...pengeluaranUji, dibuatPada: 2 })) as number

    await hapusBanyakTransaksi([
      { jenis: 'pengeluaran', id: idPengeluaran },
      { jenis: 'dana-masuk', id: idDanaMasuk }
    ])

    expect(await db.pengeluaran.count()).toBe(1)
    expect(await db.pengeluaran.get(idSisa)).toBeTruthy()
    expect(await db.danaMasuk.count()).toBe(0)
  })
})

describe('hapus semua transaksi', () => {
  it('mengosongkan kedua tabel transaksi', async () => {
    await hapusSemuaTransaksi()

    expect(await db.pengeluaran.count()).toBe(0)
    expect(await db.danaMasuk.count()).toBe(0)
  })
})
