import { MASTER_BAWAAN, PENGATURAN_BAWAAN } from '../db'
import type { DanaMasuk, MasterData, Pengaturan, Pengeluaran } from '../types'

export interface Cadangan {
  aplikasi: 'pencatat-keuangan'
  versi: 1
  dibuatPada: string
  pengaturan: Pengaturan
  pengeluaran: Pengeluaran[]
  danaMasuk: DanaMasuk[]
}

export function buatCadangan(
  pengaturan: Pengaturan,
  pengeluaran: Pengeluaran[],
  danaMasuk: DanaMasuk[]
): Cadangan {
  return {
    aplikasi: 'pencatat-keuangan',
    versi: 1,
    dibuatPada: new Date().toISOString(),
    pengaturan,
    pengeluaran,
    danaMasuk
  }
}

function objek(nilai: unknown): Record<string, unknown> {
  if (!nilai || typeof nilai !== 'object' || Array.isArray(nilai)) {
    throw new Error('Struktur cadangan tidak dikenali.')
  }
  return nilai as Record<string, unknown>
}

function teks(nilai: unknown, bawaan = ''): string {
  return typeof nilai === 'string' ? nilai : bawaan
}

function angka(nilai: unknown, bawaan = 0): number {
  return typeof nilai === 'number' && Number.isFinite(nilai) ? nilai : bawaan
}

function tanggalValid(nilai: unknown): string {
  const t = teks(nilai)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw new Error('Ada tanggal yang tidak valid di file cadangan.')
  return t
}

function daftarTeks(nilai: unknown, bawaan: string[]): string[] {
  if (!Array.isArray(nilai)) return bawaan
  const bersih = nilai.filter((x): x is string => typeof x === 'string' && x.trim() !== '')
  return bersih.length ? bersih : bawaan
}

function uraiPengaturan(nilai: unknown): Pengaturan {
  const o = objek(nilai)
  const master = o.master && typeof o.master === 'object' && !Array.isArray(o.master) ? objek(o.master) : {}
  const masterBersih: MasterData = {
    company: daftarTeks(master.company, MASTER_BAWAAN.company),
    kategori: daftarTeks(master.kategori, MASTER_BAWAAN.kategori)
  }
  return {
    key: 'app',
    saldoAwal: angka(o.saldoAwal, PENGATURAN_BAWAAN.saldoAwal),
    batasPeringatan: angka(o.batasPeringatan, PENGATURAN_BAWAAN.batasPeringatan),
    formatTanggal: o.formatTanggal === 'dmy' ? 'dmy' : 'iso',
    master: masterBersih,
    cadanganTerakhir: typeof o.cadanganTerakhir === 'string' ? o.cadanganTerakhir : null
  }
}

export function uraiCadangan(teksFile: string): Cadangan {
  let data: unknown
  try {
    data = JSON.parse(teksFile)
  } catch {
    throw new Error('File bukan JSON yang valid.')
  }
  const o = objek(data)
  if (o.aplikasi !== 'pencatat-keuangan') {
    throw new Error('File ini bukan cadangan Pencatat Keuangan.')
  }
  if (!Array.isArray(o.pengeluaran) || !Array.isArray(o.danaMasuk)) {
    throw new Error('Cadangan tidak memuat daftar pengeluaran dan dana masuk.')
  }

  const pengeluaran = o.pengeluaran.map((baris, i): Pengeluaran => {
    const b = objek(baris)
    try {
      const row: Pengeluaran = {
        tanggal: tanggalValid(b.tanggal),
        jumlah: Math.round(angka(b.jumlah)),
        company: teks(b.company),
        kategori: teks(b.kategori),
        keterangan: teks(b.keterangan),
        fotoNama: teks(b.fotoNama),
        fotoUrl: teks(b.fotoUrl),
        statusReimburse: Boolean(b.statusReimburse),
        sudahDisalin: Boolean(b.sudahDisalin),
        dibuatPada: angka(b.dibuatPada, Date.now() + i)
      }
      if (typeof b.id === 'number' && b.id > 0) row.id = b.id
      return row
    } catch (error) {
      throw new Error(`Pengeluaran baris ${i + 1}: ${(error as Error).message}`)
    }
  })

  const danaMasuk = o.danaMasuk.map((baris, i): DanaMasuk => {
    const b = objek(baris)
    try {
      const row: DanaMasuk = {
        tanggal: tanggalValid(b.tanggal),
        jumlah: Math.round(angka(b.jumlah)),
        keterangan: teks(b.keterangan),
        buktiNama: teks(b.buktiNama),
        buktiUrl: teks(b.buktiUrl),
        metode: b.metode === 'CASH' ? 'CASH' : 'TRANSFER',
        sudahDisalin: Boolean(b.sudahDisalin),
        dibuatPada: angka(b.dibuatPada, Date.now() + i)
      }
      if (typeof b.id === 'number' && b.id > 0) row.id = b.id
      return row
    } catch (error) {
      throw new Error(`Dana masuk baris ${i + 1}: ${(error as Error).message}`)
    }
  })

  return {
    aplikasi: 'pencatat-keuangan',
    versi: 1,
    dibuatPada: teks(o.dibuatPada, new Date().toISOString()),
    pengaturan: uraiPengaturan(o.pengaturan ?? {}),
    pengeluaran,
    danaMasuk
  }
}

export function namaFileCadangan(): string {
  const d = new Date()
  const dua = (n: number) => String(n).padStart(2, '0')
  return `pencatat-keuangan-${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}.json`
}

export function unduhTeks(namaFile: string, isi: string): void {
  const blob = new Blob([isi], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const tautan = document.createElement('a')
  tautan.href = url
  tautan.download = namaFile
  document.body.appendChild(tautan)
  tautan.click()
  tautan.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
