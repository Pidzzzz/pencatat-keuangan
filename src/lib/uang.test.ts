import { describe, expect, it } from 'vitest'
import { angkaDariInput, angkaPolos, formatRingkas, formatRupiah } from './uang'
import { labelBulan, tanggalTempel, selisihHari, isoDariDate } from './tanggal'

describe('formatRupiah', () => {
  it('memakai pemisah ribuan titik dan awalan Rp', () => {
    expect(formatRupiah(1_000_000)).toBe('Rp 1.000.000')
    expect(formatRupiah(0)).toBe('Rp 0')
  })

  it('menaruh tanda minus di depan Rp', () => {
    expect(formatRupiah(-60_000)).toBe('-Rp 60.000')
  })
})

describe('angkaDariInput', () => {
  it('mengambil digit dari ketikan berformat', () => {
    expect(angkaDariInput('Rp 1.000.000')).toBe(1_000_000)
    expect(angkaDariInput('62.000')).toBe(62_000)
    expect(angkaDariInput('')).toBe(0)
  })
})

describe('angkaPolos', () => {
  it('tidak memakai pemisah ribuan', () => {
    expect(angkaPolos(7_000_000)).toBe('7000000')
  })
})

describe('formatRingkas', () => {
  it('memakai juta dua desimal dan ribuan bulat', () => {
    expect(formatRingkas(2_450_000)).toBe('2,45jt')
    expect(formatRingkas(3_500_000)).toBe('3,50jt')
    expect(formatRingkas(625_000)).toBe('625rb')
    expect(formatRingkas(500)).toBe('500')
  })
})

describe('tanggalTempel', () => {
  it('memakai ISO apa adanya', () => {
    expect(tanggalTempel('2026-11-23', 'iso')).toBe('2026-11-23')
  })

  it('membalik ke dd/mm/yyyy bila dipilih', () => {
    expect(tanggalTempel('2026-11-23', 'dmy')).toBe('23/11/2026')
  })
})

describe('labelBulan', () => {
  it('memakai nama bulan Indonesia', () => {
    expect(labelBulan('2026-11')).toBe('November 2026')
  })

  it('menerima gaya pendek', () => {
    expect(labelBulan('2026-11', 'short')).toBe('Nov 2026')
  })
})

describe('isoDariDate', () => {
  it('memakai tanggal lokal, bukan UTC', () => {
    expect(isoDariDate(new Date(2026, 10, 3))).toBe('2026-11-03')
  })
})

describe('selisihHari', () => {
  it('menghitung hari penuh', () => {
    const hariIni = isoDariDate(new Date())
    expect(selisihHari(hariIni)).toBe(0)
  })
})
