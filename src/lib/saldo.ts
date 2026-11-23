export type StatusSaldo = 'ok' | 'warn' | 'neg'

export const LABEL_STATUS: Record<StatusSaldo, string> = {
  ok: 'Aman',
  warn: 'Hampir minus',
  neg: 'Minus'
}

export function statusSaldo(saldo: number, batasPeringatan: number): StatusSaldo {
  if (saldo < 0) return 'neg'
  if (saldo <= batasPeringatan) return 'warn'
  return 'ok'
}

export interface RingkasanSaldo {
  saldo: number
  totalDanaMasuk: number
  totalPengeluaran: number
  totalDana: number
  persenTerpakai: number
  status: StatusSaldo
}

const jumlah = (list: { jumlah: number }[]) => list.reduce((total, x) => total + x.jumlah, 0)

export function ringkasanSaldo(
  saldoAwal: number,
  pengeluaran: { jumlah: number }[],
  danaMasuk: { jumlah: number }[],
  batasPeringatan: number
): RingkasanSaldo {
  const totalPengeluaran = jumlah(pengeluaran)
  const totalDanaMasuk = jumlah(danaMasuk)
  const totalDana = saldoAwal + totalDanaMasuk
  const saldo = totalDana - totalPengeluaran
  const persenTerpakai = totalDana > 0 ? Math.min(100, Math.max(0, Math.round((totalPengeluaran / totalDana) * 100))) : 0
  return {
    saldo,
    totalDanaMasuk,
    totalPengeluaran,
    totalDana,
    persenTerpakai,
    status: statusSaldo(saldo, batasPeringatan)
  }
}

export function pesanStatus(status: StatusSaldo, saldo: number, batas: number, rp: (n: number) => string): string {
  if (status === 'neg') {
    return `Saldo minus ${rp(-saldo)}. Hentikan pengeluaran sampai ada dana masuk.`
  }
  if (status === 'warn') {
    return `Sisa di bawah batas peringatan ${rp(batas)}. Tahan pengeluaran atau tunggu dana masuk berikutnya.`
  }
  return `Saldo aman. Sisa di atas batas peringatan ${rp(batas)}.`
}
