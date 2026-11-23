import { describe, expect, it } from 'vitest'
import { pesanStatus, ringkasanSaldo, statusSaldo } from './saldo'

describe('statusSaldo', () => {
  it('menandai minus hanya saat saldo di bawah nol', () => {
    expect(statusSaldo(-1, 100_000)).toBe('neg')
    expect(statusSaldo(0, 100_000)).toBe('warn')
    expect(statusSaldo(100_000, 100_000)).toBe('warn')
    expect(statusSaldo(100_001, 100_000)).toBe('ok')
  })
})

describe('ringkasanSaldo', () => {
  it('menghitung saldo dari saldo awal + dana masuk - pengeluaran', () => {
    const hasil = ringkasanSaldo(
      1_000_000,
      [{ jumlah: 3_500_000 }, { jumlah: 2_400_000 }],
      [{ jumlah: 7_000_000 }],
      100_000
    )
    expect(hasil.saldo).toBe(2_100_000)
    expect(hasil.totalDanaMasuk).toBe(7_000_000)
    expect(hasil.totalPengeluaran).toBe(5_900_000)
    expect(hasil.totalDana).toBe(8_000_000)
    expect(hasil.persenTerpakai).toBe(74)
    expect(hasil.status).toBe('ok')
  })

  it('tidak membagi nol saat belum ada dana', () => {
    const hasil = ringkasanSaldo(0, [], [], 100_000)
    expect(hasil.persenTerpakai).toBe(0)
    expect(hasil.saldo).toBe(0)
    expect(hasil.status).toBe('warn')
  })

  it('membatasi persentase ke 100 saat pengeluaran melebihi dana', () => {
    const hasil = ringkasanSaldo(0, [{ jumlah: 500 }], [{ jumlah: 100 }], 100_000)
    expect(hasil.persenTerpakai).toBe(100)
    expect(hasil.saldo).toBe(-400)
    expect(hasil.status).toBe('neg')
  })
})

describe('pesanStatus', () => {
  const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`

  it('menyebut jumlah kekurangan saat minus', () => {
    expect(pesanStatus('neg', -60_000, 100_000, rp)).toContain('Rp 60.000')
  })

  it('menyebut batas peringatan saat hampir minus', () => {
    expect(pesanStatus('warn', 50_000, 100_000, rp)).toContain('Rp 100.000')
  })
})
