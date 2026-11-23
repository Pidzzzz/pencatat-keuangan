import { useEffect, useState } from 'react'
import type { JenisTransaksi } from '../types'

export type Rute =
  | { nama: 'beranda' }
  | { nama: 'transaksi' }
  | { nama: 'salin' }
  | { nama: 'pengaturan' }
  | { nama: 'form'; jenis: JenisTransaksi; id?: number }

const JENIS: JenisTransaksi[] = ['pengeluaran', 'dana-masuk']

export function bacaRute(hash: string): Rute {
  const bagian = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const [kepala, kedua, ketiga] = bagian

  if (kepala === 'transaksi') return { nama: 'transaksi' }
  if (kepala === 'salin') return { nama: 'salin' }
  if (kepala === 'pengaturan') return { nama: 'pengaturan' }

  if (kepala === 'catat' && JENIS.includes(kedua as JenisTransaksi)) {
    return { nama: 'form', jenis: kedua as JenisTransaksi }
  }
  if (kepala === 'ubah' && JENIS.includes(kedua as JenisTransaksi)) {
    const id = Number(ketiga)
    if (Number.isInteger(id) && id > 0) {
      return { nama: 'form', jenis: kedua as JenisTransaksi, id }
    }
  }
  return { nama: 'beranda' }
}

export function kunciRute(rute: Rute): string {
  if (rute.nama === 'form') return `${rute.nama}-${rute.jenis}-${rute.id ?? 'baru'}`
  return rute.nama
}

export function keJalur(jalur: string): void {
  window.location.hash = `#/${jalur.replace(/^\/+/, '')}`
}

export function useRute(): Rute {
  const [rute, setRute] = useState<Rute>(() => bacaRute(window.location.hash))

  useEffect(() => {
    const perbarui = () => setRute(bacaRute(window.location.hash))
    window.addEventListener('hashchange', perbarui)
    return () => window.removeEventListener('hashchange', perbarui)
  }, [])

  return rute
}
