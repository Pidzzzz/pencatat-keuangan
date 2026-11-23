// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { db, PENGATURAN_BAWAAN } from '../db'
import type { DanaMasuk, Pengeluaran } from '../types'
import { Salin } from './Salin'
import { FormTransaksi } from './FormTransaksi'

const reactAktEnvironment = globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
reactAktEnvironment.IS_REACT_ACT_ENVIRONMENT = true

const pengeluaranUji: Pengeluaran[] = [
  {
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
    tanggal: '2026-11-22',
    jumlah: 28000,
    company: 'PIM',
    kategori: 'BENSIN',
    fotoNama: 'bensin.jpg',
    statusReimburse: true,
    sudahDisalin: false,
    dibuatPada: 2
  },
  {
    tanggal: '2026-11-20',
    jumlah: 99000,
    company: 'EFTON',
    kategori: 'ATK',
    keterangan: 'Sudah ditandai',
    statusReimburse: false,
    sudahDisalin: true,
    dibuatPada: 3
  }
]

const danaMasukUji: DanaMasuk[] = [
  {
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
    tanggal: '2026-11-19',
    jumlah: 100000,
    keterangan: 'Dana tertanda',
    metode: 'CASH',
    sudahDisalin: true,
    dibuatPada: 2
  }
]

beforeEach(async () => {
  await db.open()
  await db.pengeluaran.clear()
  await db.danaMasuk.clear()
  await db.pengaturan.clear()
  await db.pengaturan.put({
    ...PENGATURAN_BAWAAN,
    master: {
      company: [...PENGATURAN_BAWAAN.master.company],
      kategori: [...PENGATURAN_BAWAAN.master.kategori]
    }
  })
  await db.pengeluaran.bulkAdd(pengeluaranUji)
  await db.danaMasuk.bulkAdd(danaMasukUji)
})

afterEach(() => {
  cleanup()
})

describe('kontrak layar Salin', () => {
  it('menyajikan tepat dua blok dan tombol Unduh .xlsx', async () => {
    render(<Salin />)
    await screen.findByText('Salin ke Excel')
    await waitFor(() => expect(document.querySelectorAll('.blok-salin')).toHaveLength(2))

    expect(screen.getByText('Blok 1 · Pengeluaran')).toBeTruthy()
    expect(screen.getByText('Blok 2 · Dana masuk')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Unduh .xlsx' })).toBeTruthy()
    expect(document.body.innerHTML).not.toContain('Blok 3')
    expect(document.body.innerHTML).not.toContain('Dana dari')
    expect(screen.getAllByText('2 baris')).toHaveLength(1)
    expect(screen.getAllByText('1 baris')).toHaveLength(1)
  })
})

describe('kontrak formulir pengeluaran', () => {
  it('tidak lagi memuat pilihan Dana dari maupun sumber dana', async () => {
    render(<FormTransaksi jenis="pengeluaran" />)
    await screen.findByText('Catat transaksi')
    await waitFor(() => expect(document.querySelector('#jumlah')).toBeTruthy())

    expect(document.querySelector('#dana-dari')).toBeNull()
    expect(document.body.innerHTML).not.toContain('Dana dari')
    expect(document.body.textContent).not.toContain('EFTON-A')
    expect(screen.getByText('Company')).toBeTruthy()
    expect(screen.getByText('Kategori')).toBeTruthy()
  })
})

describe('master data', () => {
  it('hanya menyimpan Company dan Kategori', () => {
    expect(Object.keys(PENGATURAN_BAWAAN.master).sort()).toEqual(['company', 'kategori'])
  })
})
