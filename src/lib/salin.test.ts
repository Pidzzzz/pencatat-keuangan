import { describe, expect, it } from 'vitest'
import type { DanaMasuk, Pengeluaran } from '../types'
import {
  ambilTertunda,
  bersihkan,
  blokDanaMasuk,
  blokPengeluaran,
  selHyperlink,
  urutUntukTempel
} from './salin'

function pengeluaran(ubah: Partial<Pengeluaran> = {}): Pengeluaran {
  return {
    id: 1,
    tanggal: '2026-11-23',
    jumlah: 62_000,
    company: 'MSP',
    kategori: 'KONSUMSI',
    keterangan: 'Makan malam',
    fotoNama: '',
    fotoUrl: '',
    statusReimburse: false,
    sudahDisalin: false,
    dibuatPada: 1,
    ...ubah
  }
}

function danaMasuk(ubah: Partial<DanaMasuk> = {}): DanaMasuk {
  return {
    id: 1,
    tanggal: '2026-11-18',
    jumlah: 7_000_000,
    keterangan: 'Operasional 3',
    buktiNama: '18-11-2026.jpeg',
    buktiUrl: '',
    metode: 'TRANSFER',
    sudahDisalin: false,
    dibuatPada: 1,
    ...ubah
  }
}

describe('bersihkan', () => {
  it('mengganti tab dan baris baru dengan spasi', () => {
    expect(bersihkan('  Makan\tsiang\n')).toBe('Makan siang')
  })
})

describe('selHyperlink', () => {
  it('mengeluarkan rumus HYPERLINK dengan pemisah titik koma', () => {
    expect(selHyperlink('23-11-2026.jpeg', 'https://drive.google.com/file/d/abc/view')).toBe(
      '=HYPERLINK("https://drive.google.com/file/d/abc/view";"23-11-2026.jpeg")'
    )
  })

  it('memakai nama polos bila tanpa tautan', () => {
    expect(selHyperlink('23-11-2026.jpeg', '')).toBe('23-11-2026.jpeg')
  })

  it('memakai tautan sebagai label bila nama kosong', () => {
    expect(selHyperlink('', 'https://drive.google.com/x')).toBe(
      '=HYPERLINK("https://drive.google.com/x";"https://drive.google.com/x")'
    )
  })

  it('kosong bila nama dan tautan kosong', () => {
    expect(selHyperlink(' ', '')).toBe('')
  })

  it('membuang kutip ganda dan tab dari argumen rumus', () => {
    expect(selHyperlink('foto "A".jpg\t', 'https://drive.google.com/a"b')).toBe(
      '=HYPERLINK("https://drive.google.com/ab";"foto A.jpg")'
    )
  })
})

describe('blokPengeluaran', () => {
  it('menghasilkan kolom B sampai H dengan angka polos', () => {
    const teks = blokPengeluaran([pengeluaran()], 'iso')
    expect(teks).toBe('2026-11-23\t62000\tMSP\tKONSUMSI\tMakan malam\t\tFALSE')
  })

  it('mengikuti format tanggal dd/mm/yyyy bila dipilih', () => {
    const teks = blokPengeluaran([pengeluaran()], 'dmy')
    expect(teks.startsWith('23/11/2026\t')).toBe(true)
  })

  it('menulis TRUE saat sudah direimburse', () => {
    const teks = blokPengeluaran([pengeluaran({ statusReimburse: true })], 'iso')
    expect(teks.endsWith('\tTRUE')).toBe(true)
  })

  it('menyisipkan rumus HYPERLINK pada kolom foto', () => {
    const teks = blokPengeluaran(
      [
        pengeluaran({
          fotoNama: 'struk.jpg',
          fotoUrl: 'https://drive.google.com/file/d/abc/view'
        })
      ],
      'iso'
    )
    expect(teks.split('\t')[5]).toBe('=HYPERLINK("https://drive.google.com/file/d/abc/view";"struk.jpg")')
  })

  it('mengurutkan baris lama ke baru agar sejajar dengan sheet', () => {
    const teks = blokPengeluaran(
      [
        pengeluaran({ tanggal: '2026-11-23', jumlah: 3, dibuatPada: 2 }),
        pengeluaran({ tanggal: '2026-11-21', jumlah: 1, dibuatPada: 1 }),
        pengeluaran({ tanggal: '2026-11-23', jumlah: 2, dibuatPada: 1 })
      ],
      'iso'
    )
    expect(teks.split('\n').map((x) => x.split('\t')[1])).toEqual(['1', '2', '3'])
  })
})

describe('ambilTertunda', () => {
  it('hanya mengembalikan baris yang belum ditandai', () => {
    const hasil = ambilTertunda(
      [
        pengeluaran({ id: 1, sudahDisalin: false }),
        pengeluaran({ id: 2, sudahDisalin: true })
      ],
      [danaMasuk({ sudahDisalin: true })]
    )
    expect(hasil.pengeluaran.map((x) => x.id)).toEqual([1])
    expect(hasil.danaMasuk).toHaveLength(0)
  })
})

describe('blokDanaMasuk', () => {
  it('menghasilkan kolom L sampai P', () => {
    expect(blokDanaMasuk([danaMasuk()], 'iso')).toBe(
      '2026-11-18\t7000000\tOperasional 3\t18-11-2026.jpeg\tTRANSFER'
    )
  })

  it('memakai rumus HYPERLINK saat bukti punya tautan', () => {
    const teks = blokDanaMasuk(
      [danaMasuk({ buktiUrl: 'https://drive.google.com/f/1' })],
      'iso'
    )
    expect(teks.split('\t')[3]).toBe('=HYPERLINK("https://drive.google.com/f/1";"18-11-2026.jpeg")')
  })
})

describe('urutUntukTempel', () => {
  it('tidak mengubah array asli', () => {
    const asli = [pengeluaran({ tanggal: '2026-11-24' }), pengeluaran({ tanggal: '2026-11-23' })]
    urutUntukTempel(asli)
    expect(asli[0].tanggal).toBe('2026-11-24')
  })
})
