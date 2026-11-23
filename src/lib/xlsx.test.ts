import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import * as XLSX from 'xlsx'
import type { CellObject, WorkSheet } from 'xlsx'
import type { DanaMasuk, Pengeluaran } from '../types'
import { ambilTertunda } from './salin'
import { buatBerkasXlsx, NAMA_SHEET } from './xlsx'

const KOLOM = 'ABCDEFGHIJKLMNOP'.split('')

// Kepala kolom A–P disalin dari template saat pengembangan, lalu ditanam di sini
// agar tes tidak pernah membaca berkas referensi/data asli.
const KEPALA_TEMPLATE = [
  '',
  'Tanggal',
  'Jumlah',
  'Company',
  'Kategori',
  'Keterangan',
  'Foto Struk (Nota)',
  'Status Reimbust',
  'Tahun',
  'Bulan',
  'Dana dari',
  'Tanggal',
  'Jumlah',
  'Keterangan',
  'Bukti Transfer',
  'Metode'
]

const dataLamaPengeluaran = {
  id: 3,
  tanggal: '2026-11-24',
  jumlah: 15000,
  company: 'EFTON',
  kategori: 'ATK',
  keterangan: 'Pulpen',
  statusReimburse: false,
  sudahDisalin: false,
  dibuatPada: 3,
  danaDari: 'EFTON-A'
}
const pengeluaranLama: Pengeluaran = dataLamaPengeluaran

const tertandaPengeluaran: Pengeluaran = {
  id: 4,
  tanggal: '2026-11-20',
  jumlah: 99000,
  company: 'MSP',
  kategori: 'LAIN-LAIN',
  keterangan: 'PENGELUARAN-TERTANDA',
  fotoNama: 'lama.jpg',
  fotoUrl: 'https://drive.google.com/file/d/OLD/view',
  statusReimburse: false,
  sudahDisalin: true,
  dibuatPada: 4
}

const semuaPengeluaran: Pengeluaran[] = [
  {
    id: 1,
    tanggal: '2026-11-23',
    jumlah: 62000,
    company: 'MSP',
    kategori: 'KONSUMSI',
    keterangan: 'Makan malam',
    fotoNama: 'makan.jpg',
    fotoUrl: 'https://drive.google.com/file/d/AAA/view',
    statusReimburse: false,
    sudahDisalin: false,
    dibuatPada: 1
  },
  {
    // tanpa kunci keterangan dan fotoUrl: bentuk catatan lama
    id: 2,
    tanggal: '2026-11-22',
    jumlah: 28000,
    company: 'PIM',
    kategori: 'BENSIN',
    fotoNama: 'bensin.jpg',
    statusReimburse: true,
    sudahDisalin: false,
    dibuatPada: 2
  },
  pengeluaranLama,
  tertandaPengeluaran
]

const semuaDanaMasuk: DanaMasuk[] = [
  {
    id: 1,
    tanggal: '2026-11-18',
    jumlah: 7000000,
    keterangan: 'Operasional 3',
    buktiNama: 'bukti.jpg',
    buktiUrl: 'https://drive.google.com/file/d/BBB/view',
    metode: 'TRANSFER',
    sudahDisalin: false,
    dibuatPada: 1
  },
  {
    // tanpa kunci buktiUrl
    id: 2,
    tanggal: '2026-11-25',
    jumlah: 500000,
    keterangan: 'Tambahan',
    buktiNama: 'cash.jpg',
    metode: 'CASH',
    sudahDisalin: false,
    dibuatPada: 2
  },
  {
    id: 3,
    tanggal: '2026-11-19',
    jumlah: 100000,
    keterangan: 'DANA-TERTANDA',
    metode: 'CASH',
    sudahDisalin: true,
    dibuatPada: 3
  }
]

const tertunda = ambilTertunda(semuaPengeluaran, semuaDanaMasuk)

let folder = ''
let berkas = ''
let ws: WorkSheet

function hari(cell?: CellObject): [number, number, number] {
  expect(cell?.v).toBeInstanceOf(Date)
  const tanggal = cell?.v as Date
  return [tanggal.getFullYear(), tanggal.getMonth() + 1, tanggal.getDate()]
}

beforeAll(async () => {
  const isi = await buatBerkasXlsx(tertunda.pengeluaran, tertunda.danaMasuk)
  folder = mkdtempSync(join(tmpdir(), 'pencatat-keuangan-'))
  berkas = join(folder, 'pencatat-keuangan-20261123.xlsx')
  writeFileSync(berkas, Buffer.from(isi))
  const wb = XLSX.readFile(berkas, { cellDates: true })
  const sheet = wb.Sheets[NAMA_SHEET]
  if (!sheet) throw new Error('Sheet Transaksi Rafli tidak ditemukan pada berkas hasil ekspor.')
  ws = sheet
})

afterAll(() => {
  if (folder) rmSync(folder, { recursive: true, force: true })
})

describe('ekspor .xlsx dibaca kembali', () => {
  it('berisi satu sheet bernama Transaksi Rafli', () => {
    const wb = XLSX.readFile(berkas)
    expect(wb.SheetNames).toEqual([NAMA_SHEET])
  })

  it('kepala baris 4 sama persis dengan teks template yang ditanam', () => {
    const kepalaEkspor = KOLOM.map((k) => ws[`${k}4`]?.v ?? '')
    expect(kepalaEkspor).toEqual(KEPALA_TEMPLATE)
    expect(ws['A4']).toBeUndefined()
    expect(ws['B4']?.v).toBe('Tanggal')
  })

  it('data mulai baris 5 dan hanya baris belum ditandai yang ikut', () => {
    expect(ws['A4']?.v).toBeUndefined()
    expect(ws['A5']?.v).toBe(1)
    expect(ws['A6']?.v).toBe(2)
    expect(ws['A7']?.v).toBe(3)
    expect(ws['A8']).toBeUndefined()
    const seluruh = JSON.stringify(ws)
    expect(seluruh).not.toContain('PENGELUARAN-TERTANDA')
    expect(seluruh).not.toContain('DANA-TERTANDA')
    expect(seluruh).not.toContain('99000')
  })

  it('baris judul mengikuti template', () => {
    expect(ws['B2']?.v).toBe('Pengeluaran')
    expect(ws['L2']?.v).toBe('Dana Masuk')
  })
})

describe('sel per sel hasil ekspor', () => {
  it('A berisi nomor urut angka', () => {
    for (const [alamat, nilai] of [
      ['A5', 1],
      ['A6', 2],
      ['A7', 3]
    ] as const) {
      expect(ws[alamat]?.t).toBe('n')
      expect(ws[alamat]?.v).toBe(nilai)
    }
  })

  it('B dan L berisi tanggal Excel asli, bukan teks', () => {
    expect(hari(ws['B5'])).toEqual([2026, 11, 22])
    expect(hari(ws['B6'])).toEqual([2026, 11, 23])
    expect(hari(ws['B7'])).toEqual([2026, 11, 24])
    expect(hari(ws['L5'])).toEqual([2026, 11, 18])
    expect(hari(ws['L6'])).toEqual([2026, 11, 25])
    expect(ws['L7']).toBeUndefined()
  })

  it('C dan M berisi jumlah sebagai angka', () => {
    expect(ws['C5']?.t).toBe('n')
    expect(ws['C5']?.v).toBe(28000)
    expect(ws['C6']?.v).toBe(62000)
    expect(ws['C7']?.v).toBe(15000)
    expect(ws['M5']?.t).toBe('n')
    expect(ws['M5']?.v).toBe(7000000)
    expect(ws['M6']?.v).toBe(500000)
    expect(ws['M7']).toBeUndefined()
  })

  it('G dan O berisi hyperlink asli dengan target dan teks persis', () => {
    expect(ws['G6']?.v).toBe('makan.jpg')
    expect(ws['G6']?.l?.Target).toBe('https://drive.google.com/file/d/AAA/view')
    expect(ws['O5']?.v).toBe('bukti.jpg')
    expect(ws['O5']?.l?.Target).toBe('https://drive.google.com/file/d/BBB/view')
  })

  it('G dan O berisi nama polos saat tanpa tautan', () => {
    expect(ws['G5']?.v).toBe('bensin.jpg')
    expect(ws['G5']?.l).toBeUndefined()
    expect(ws['O6']?.v).toBe('cash.jpg')
    expect(ws['O6']?.l).toBeUndefined()
  })

  it('G dan O kosong saat tidak ada foto maupun bukti', () => {
    expect(ws['G7']).toBeUndefined()
    expect(ws['O7']).toBeUndefined()
  })

  it('H berisi boolean', () => {
    expect(ws['H5']?.t).toBe('b')
    expect(ws['H5']?.v).toBe(true)
    expect(ws['H6']?.v).toBe(false)
    expect(ws['H7']?.v).toBe(false)
  })

  it('I dan J berisi rumus yang menunjuk barisnya', () => {
    expect(ws['I5']?.f).toBe('YEAR(B5)')
    expect(ws['J5']?.f).toBe('MONTH(B5)')
    expect(ws['I6']?.f).toBe('YEAR(B6)')
    expect(ws['J6']?.f).toBe('MONTH(B6)')
    expect(ws['I7']?.f).toBe('YEAR(B7)')
    expect(ws['J7']?.f).toBe('MONTH(B7)')
    expect(ws['I5']?.v).toBe(2026)
    expect(ws['J5']?.v).toBe(11)
  })

  it('K selalu kosong dan P berisi metode', () => {
    expect(ws['K5']).toBeUndefined()
    expect(ws['K6']).toBeUndefined()
    expect(ws['K7']).toBeUndefined()
    expect(ws['P5']?.v).toBe('TRANSFER')
    expect(ws['P6']?.v).toBe('CASH')
  })

  it('D E F N berisi teks data', () => {
    expect(ws['D5']?.v).toBe('PIM')
    expect(ws['E5']?.v).toBe('BENSIN')
    expect(ws['F5']).toBeUndefined()
    expect(ws['D6']?.v).toBe('MSP')
    expect(ws['F6']?.v).toBe('Makan malam')
    expect(ws['N5']?.v).toBe('Operasional 3')
    expect(ws['N6']?.v).toBe('Tambahan')
  })
})
