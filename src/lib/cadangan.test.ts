import { describe, expect, it } from 'vitest'
import { PENGATURAN_BAWAAN } from '../db'
import type { DanaMasuk, Pengeluaran } from '../types'
import { buatCadangan, uraiCadangan } from './cadangan'

const pengeluaran: Pengeluaran = {
  id: 1,
  tanggal: '2026-11-23',
  jumlah: 62_000,
  company: 'MSP',
  kategori: 'KONSUMSI',
  keterangan: 'Makan malam',
  fotoNama: 'struk.jpg',
  fotoUrl: 'https://drive.google.com/x',
  statusReimburse: false,
  sudahDisalin: false,
  dibuatPada: 100
}

const danaMasuk: DanaMasuk = {
  id: 1,
  tanggal: '2026-11-18',
  jumlah: 7_000_000,
  keterangan: 'Operasional 3',
  buktiNama: 'bukti.jpg',
  buktiUrl: '',
  metode: 'TRANSFER',
  sudahDisalin: true,
  dibuatPada: 50
}

describe('cadangan', () => {
  it('bolak-balik tetap utuh', () => {
    const cadangan = buatCadangan(PENGATURAN_BAWAAN, [pengeluaran], [danaMasuk])
    const hasil = uraiCadangan(JSON.stringify(cadangan))
    expect(hasil.pengeluaran).toHaveLength(1)
    expect(hasil.pengeluaran[0]).toEqual(pengeluaran)
    expect(hasil.danaMasuk[0]).toEqual(danaMasuk)
    expect(hasil.pengaturan.master.kategori).toHaveLength(11)
  })

  it('menolak file yang bukan cadangan aplikasi ini', () => {
    expect(() => uraiCadangan('{"aplikasi":"lain"}')).toThrow(/bukan cadangan/i)
  })

  it('menolak JSON rusak', () => {
    expect(() => uraiCadangan('{oops')).toThrow(/JSON/i)
  })

  it('menolak tanggal tidak valid', () => {
    const rusak = {
      aplikasi: 'pencatat-keuangan',
      pengaturan: PENGATURAN_BAWAAN,
      pengeluaran: [{ ...pengeluaran, tanggal: '23-11-2026' }],
      danaMasuk: []
    }
    expect(() => uraiCadangan(JSON.stringify(rusak))).toThrow(/tanggal/i)
  })

  it('memakai master bawaan bila daftar master hilang', () => {
    const minimal = {
      aplikasi: 'pencatat-keuangan',
      pengaturan: { saldoAwal: 500_000 },
      pengeluaran: [],
      danaMasuk: []
    }
    const hasil = uraiCadangan(JSON.stringify(minimal))
    expect(hasil.pengaturan.saldoAwal).toBe(500_000)
    expect(hasil.pengaturan.batasPeringatan).toBe(100_000)
    expect(hasil.pengaturan.master.company).toEqual(PENGATURAN_BAWAAN.master.company)
  })

  it('mengabaikan danaDari lama pada catatan tanpa galat', () => {
    const lama = {
      aplikasi: 'pencatat-keuangan',
      pengaturan: PENGATURAN_BAWAAN,
      pengeluaran: [{ ...pengeluaran, danaDari: 'EFTON-B' }],
      danaMasuk: []
    }
    const hasil = uraiCadangan(JSON.stringify(lama))
    expect('danaDari' in hasil.pengeluaran[0]).toBe(false)
    expect(hasil.pengeluaran[0].keterangan).toBe('Makan malam')
  })
})
