import { useState } from 'react'
import { labelBulan } from '../lib/tanggal'
import { bulanTersedia, gabungTransaksi } from '../lib/transaksi'
import { hapusTransaksi } from '../lib/hapus'
import { keJalur } from '../lib/router'
import { useData } from '../hooks/useData'
import { Ikon } from '../components/Ikon'
import { BarisChip, Chip } from '../components/Chip'
import { ItemTransaksi } from '../components/ItemTransaksi'
import { NavBawah } from '../components/NavBawah'
import { LayarMemuat } from '../components/Layar'

type FilterReimburse = 'semua' | 'sudah' | 'belum'

export function Transaksi() {
  const { pengaturan, pengeluaran, danaMasuk, siap } = useData()
  const [bulan, setBulan] = useState('semua')
  const [company, setCompany] = useState('Semua')
  const [kategori, setKategori] = useState('Semua')
  const [reimburse, setReimburse] = useState<FilterReimburse>('semua')
  const [filterLain, setFilterLain] = useState(false)

  if (!siap || !pengaturan) return <LayarMemuat />

  const semua = gabungTransaksi(pengeluaran, danaMasuk)
  const daftarBulan = bulanTersedia(semua)
  const filterPengeluaran = company !== 'Semua' || kategori !== 'Semua' || reimburse !== 'semua'

  const hasil = semua.filter((baris) => {
    if (bulan !== 'semua' && !baris.tanggal.startsWith(bulan)) return false
    if (filterPengeluaran && baris.jenis !== 'pengeluaran') return false
    if (company !== 'Semua' && baris.company !== company) return false
    if (kategori !== 'Semua' && baris.kategori !== kategori) return false
    if (reimburse === 'sudah' && !baris.statusReimburse) return false
    if (reimburse === 'belum' && baris.statusReimburse) return false
    return true
  })

  const adaFilter =
    bulan !== 'semua' || company !== 'Semua' || kategori !== 'Semua' || reimburse !== 'semua'

  function resetFilter() {
    setBulan('semua')
    setCompany('Semua')
    setKategori('Semua')
    setReimburse('semua')
  }

  return (
    <>
      <main className="layar">
        <header className="kepala">
          <div className="kepala-baris">
            <h1>Transaksi</h1>
            <a className="pill-catat" href="#/catat/pengeluaran">
              <Ikon nama="plus" ukuran={14} />
              <span>Catat</span>
            </a>
          </div>
        </header>

        <BarisChip label="Filter Company" gulir>
          {['Semua', ...pengaturan.master.company].map((nama) => (
            <Chip key={nama} aktif={company === nama} onClick={() => setCompany(nama)}>
              {nama}
            </Chip>
          ))}
        </BarisChip>

        <BarisChip label="Filter bulan" gulir>
          <Chip aktif={bulan === 'semua'} onClick={() => setBulan('semua')}>
            Semua bulan
          </Chip>
          {daftarBulan.map((key) => (
            <Chip key={key} aktif={bulan === key} onClick={() => setBulan(key)}>
              {labelBulan(key, 'short')}
            </Chip>
          ))}
        </BarisChip>

        <div className="filter-baris">
          <button
            type="button"
            className="tautan-filter"
            aria-expanded={filterLain}
            onClick={() => setFilterLain((v) => !v)}
          >
            {filterLain ? 'Tutup filter lain' : 'Filter lain'}
          </button>
          {adaFilter && (
            <button type="button" className="tautan-filter" onClick={resetFilter}>
              Atur ulang
            </button>
          )}
        </div>

        {filterLain && (
          <>
            <BarisChip label="Filter kategori" gulir>
              {['Semua', ...pengaturan.master.kategori].map((nama) => (
                <Chip key={nama} aktif={kategori === nama} onClick={() => setKategori(nama)}>
                  {nama}
                </Chip>
              ))}
            </BarisChip>
            <BarisChip label="Filter status reimburse">
              <Chip aktif={reimburse === 'semua'} onClick={() => setReimburse('semua')}>
                Semua status
              </Chip>
              <Chip aktif={reimburse === 'sudah'} onClick={() => setReimburse('sudah')}>
                Sudah reimburse
              </Chip>
              <Chip aktif={reimburse === 'belum'} onClick={() => setReimburse('belum')}>
                Belum reimburse
              </Chip>
            </BarisChip>
          </>
        )}

        <p className="ringkas-daftar">{hasil.length} transaksi</p>

        <div>
          {hasil.length === 0 ? (
            <p className="kosong">Belum ada transaksi untuk filter ini.</p>
          ) : (
            hasil.map((baris) => (
              <ItemTransaksi
                key={baris.kunci}
                baris={baris}
                onBuka={() => keJalur(`ubah/${baris.jenis}/${baris.id}`)}
                onHapus={() => hapusTransaksi(baris.jenis, baris.id)}
              />
            ))
          )}
        </div>
      </main>
      <NavBawah aktif="transaksi" />
    </>
  )
}
