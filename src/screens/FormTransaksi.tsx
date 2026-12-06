import { useState } from 'react'
import { db } from '../db'
import type { DanaMasuk, JenisTransaksi, Metode, Pengaturan, Pengeluaran } from '../types'
import { keJalur } from '../lib/router'
import { angkaDariInput, formatRupiah } from '../lib/uang'
import { hariIni } from '../lib/tanggal'
import { ringkasanSaldo, statusSaldo } from '../lib/saldo'
import { useData } from '../hooks/useData'
import { BarisChip, Chip } from '../components/Chip'
import { Segmen } from '../components/Segmen'
import { LencanaStatus, CatatanStatus } from '../components/Status'
import { LayarKosong, LayarMemuat } from '../components/Layar'

interface Props {
  jenis: JenisTransaksi
  id?: number
}

export function FormTransaksi({ jenis, id }: Props) {
  const { pengaturan, pengeluaran, danaMasuk, siap } = useData()

  if (!siap || !pengaturan) return <LayarMemuat />

  if (id !== undefined) {
    const awal =
      jenis === 'pengeluaran'
        ? pengeluaran.find((x) => x.id === id)
        : danaMasuk.find((x) => x.id === id)

    if (!awal) {
      return <LayarKosong pesan="Transaksi tidak ditemukan. Mungkin sudah dihapus." />
    }

    return (
      <Editor
        key={`${jenis}-${id}`}
        jenis={jenis}
        id={id}
        awal={awal}
        pengaturan={pengaturan}
        pengeluaran={pengeluaran}
        danaMasuk={danaMasuk}
      />
    )
  }

  return (
    <Editor
      key={`baru-${jenis}`}
      jenis={jenis}
      pengaturan={pengaturan}
      pengeluaran={pengeluaran}
      danaMasuk={danaMasuk}
    />
  )
}

function Editor({
  jenis,
  id,
  awal,
  pengaturan,
  pengeluaran,
  danaMasuk
}: {
  jenis: JenisTransaksi
  id?: number
  awal?: Pengeluaran | DanaMasuk
  pengaturan: Pengaturan
  pengeluaran: Pengeluaran[]
  danaMasuk: DanaMasuk[]
}) {
  const awalPengeluaran = jenis === 'pengeluaran' ? (awal as Pengeluaran | undefined) : undefined
  const awalDanaMasuk = jenis === 'dana-masuk' ? (awal as DanaMasuk | undefined) : undefined
  const edit = id !== undefined

  const [tanggal, setTanggal] = useState(awal?.tanggal ?? hariIni())
  const [jumlah, setJumlah] = useState(awal?.jumlah ?? 0)
  const [keterangan, setKeterangan] = useState(awal?.keterangan ?? '')
  const [company, setCompany] = useState(
    awalPengeluaran?.company ?? pengaturan.master.company[0] ?? ''
  )
  const [kategori, setKategori] = useState(
    awalPengeluaran?.kategori ?? pengaturan.master.kategori[0] ?? ''
  )
  const [fotoNama, setFotoNama] = useState(awalPengeluaran?.fotoNama ?? '')
  const [fotoUrl, setFotoUrl] = useState(awalPengeluaran?.fotoUrl ?? '')
  const [reimburse, setReimburse] = useState(awalPengeluaran?.statusReimburse ?? false)
  const [metode, setMetode] = useState<Metode>(awalDanaMasuk?.metode ?? 'TRANSFER')
  const [buktiNama, setBuktiNama] = useState(awalDanaMasuk?.buktiNama ?? '')
  const [buktiUrl, setBuktiUrl] = useState(awalDanaMasuk?.buktiUrl ?? '')
  const [konfirmasiMinus, setKonfirmasiMinus] = useState(false)
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false)
  const [galat, setGalat] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const ringkasan = ringkasanSaldo(
    pengaturan.saldoAwal,
    pengeluaran,
    danaMasuk,
    pengaturan.batasPeringatan
  )
  const tandaAwal = awal ? (jenis === 'pengeluaran' ? -awal.jumlah : awal.jumlah) : 0
  const tandaBaru = jenis === 'pengeluaran' ? -jumlah : jumlah
  const saldoSetelah = ringkasan.saldo - tandaAwal + tandaBaru
  const statusSetelah = statusSaldo(saldoSetelah, pengaturan.batasPeringatan)
  const minus = jenis === 'pengeluaran' && saldoSetelah < 0

  function ubahJumlah(nilai: number) {
    setJumlah(nilai)
    setKonfirmasiMinus(false)
    setGalat('')
  }

  async function simpan() {
    if (menyimpan) return
    if (!tanggal) {
      setGalat('Isi tanggal dulu.')
      return
    }
    if (jumlah <= 0) {
      setGalat('Isi jumlah dulu.')
      return
    }
    if (minus && !konfirmasiMinus) {
      setKonfirmasiMinus(true)
      setGalat('')
      return
    }

    setMenyimpan(true)
    setGalat('')
    try {
      if (jenis === 'pengeluaran') {
        const baris: Pengeluaran = {
          tanggal,
          jumlah,
          company,
          kategori,
          keterangan: keterangan.trim(),
          fotoNama: fotoNama.trim(),
          fotoUrl: fotoUrl.trim(),
          statusReimburse: reimburse,
          sudahDisalin: awalPengeluaran?.sudahDisalin ?? false,
          dibuatPada: awalPengeluaran?.dibuatPada ?? Date.now()
        }
        if (id !== undefined) await db.pengeluaran.put({ ...baris, id })
        else await db.pengeluaran.add(baris)
      } else {
        const baris: DanaMasuk = {
          tanggal,
          jumlah,
          keterangan: keterangan.trim(),
          buktiNama: buktiNama.trim(),
          buktiUrl: buktiUrl.trim(),
          metode,
          sudahDisalin: awalDanaMasuk?.sudahDisalin ?? false,
          dibuatPada: awalDanaMasuk?.dibuatPada ?? Date.now()
        }
        if (id !== undefined) await db.danaMasuk.put({ ...baris, id })
        else await db.danaMasuk.add(baris)
      }
      keJalur(edit ? 'transaksi' : 'beranda')
    } catch (error) {
      setGalat(`Gagal menyimpan: ${(error as Error).message}`)
      setMenyimpan(false)
    }
  }

  async function hapus() {
    if (id === undefined) return
    if (!konfirmasiHapus) {
      setKonfirmasiHapus(true)
      return
    }
    try {
      if (jenis === 'pengeluaran') await db.pengeluaran.delete(id)
      else await db.danaMasuk.delete(id)
      keJalur('transaksi')
    } catch (error) {
      setGalat(`Gagal menghapus: ${(error as Error).message}`)
    }
  }

  return (
    <>
      <main className="layar">
        <header className="kepala kepala-form">
          <h1>{edit ? 'Ubah transaksi' : 'Catat transaksi'}</h1>
          <button
            type="button"
            className="tautan-kecil"
            onClick={() => keJalur(edit ? 'transaksi' : 'beranda')}
          >
            Batal
          </button>
        </header>

        <Segmen<JenisTransaksi>
          label="Jenis transaksi"
          nilai={jenis}
          aksen={jenis === 'dana-masuk' ? 'mint' : 'lime'}
          nonaktif={edit}
          opsi={[
            { nilai: 'pengeluaran', label: 'Pengeluaran' },
            { nilai: 'dana-masuk', label: 'Dana masuk' }
          ]}
          onPilih={(nilai) => {
            if (!edit) keJalur(`catat/${nilai}`)
          }}
        />

        <label className="label" htmlFor="tanggal">
          Tanggal
        </label>
        <input
          id="tanggal"
          className="field"
          type="date"
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
        />

        <label className="label" htmlFor="jumlah">
          Jumlah
        </label>
        <input
          id="jumlah"
          className="jumlah-besar"
          inputMode="numeric"
          placeholder="Rp 0"
          value={jumlah ? formatRupiah(jumlah) : ''}
          onChange={(e) => ubahJumlah(angkaDariInput(e.target.value))}
        />

        {jenis === 'pengeluaran' ? (
          <>
            <span className="label">Company</span>
            <BarisChip label="Pilih Company">
              {pengaturan.master.company.map((nama) => (
                <Chip key={nama} aktif={company === nama} onClick={() => setCompany(nama)}>
                  {nama}
                </Chip>
              ))}
            </BarisChip>

            <span className="label">Kategori</span>
            <BarisChip label="Pilih kategori">
              {pengaturan.master.kategori.map((nama) => (
                <Chip key={nama} aktif={kategori === nama} onClick={() => setKategori(nama)}>
                  {nama}
                </Chip>
              ))}
            </BarisChip>

            <label className="label" htmlFor="keterangan">
              Keterangan
            </label>
            <input
              id="keterangan"
              className="field"
              value={keterangan}
              placeholder="Contoh: Makan siang"
              onChange={(e) => setKeterangan(e.target.value)}
            />

            <label className="label" htmlFor="foto-nama">
              Nama foto struk (opsional)
            </label>
            <input
              id="foto-nama"
              className="field"
              value={fotoNama}
              placeholder="23-11-2026.jpeg"
              onChange={(e) => setFotoNama(e.target.value)}
            />

            <label className="label" htmlFor="foto-url">
              Tautan Google Drive foto (opsional)
            </label>
            <input
              id="foto-url"
              className="field"
              type="url"
              inputMode="url"
              value={fotoUrl}
              placeholder="https://drive.google.com/…"
              onChange={(e) => setFotoUrl(e.target.value)}
            />

            <div className="baris-centang">
              <input
                id="reimburse"
                type="checkbox"
                checked={reimburse}
                onChange={(e) => setReimburse(e.target.checked)}
              />
              <label htmlFor="reimburse">Sudah direimburse</label>
            </div>
          </>
        ) : (
          <>
            <span className="label">Metode</span>
            <BarisChip label="Pilih metode">
              {(['TRANSFER', 'CASH'] as Metode[]).map((nama) => (
                <Chip key={nama} aktif={metode === nama} onClick={() => setMetode(nama)}>
                  {nama}
                </Chip>
              ))}
            </BarisChip>

            <label className="label" htmlFor="keterangan">
              Keterangan
            </label>
            <input
              id="keterangan"
              className="field"
              value={keterangan}
              placeholder="Contoh: Operasional 4"
              onChange={(e) => setKeterangan(e.target.value)}
            />

            <label className="label" htmlFor="bukti-nama">
              Nama bukti transfer (opsional)
            </label>
            <input
              id="bukti-nama"
              className="field"
              value={buktiNama}
              placeholder="23-11-2026.jpeg"
              onChange={(e) => setBuktiNama(e.target.value)}
            />

            <label className="label" htmlFor="bukti-url">
              Tautan Google Drive bukti (opsional)
            </label>
            <input
              id="bukti-url"
              className="field"
              type="url"
              inputMode="url"
              value={buktiUrl}
              placeholder="https://drive.google.com/…"
              onChange={(e) => setBuktiUrl(e.target.value)}
            />
          </>
        )}

        {edit && awal?.sudahDisalin && (
          <p className="catatan-kecil">
            Baris ini sudah ditandai ditempel. Perubahan di sini tidak memperbarui Excel; ubah
            manual di sheet bila perlu.
          </p>
        )}
      </main>

      <footer className="bilah-bawah">
        <div className="saldo-setelah">
          <span>Saldo setelah ini</span>
          <span className="saldo-setelah-nilai">
            {formatRupiah(saldoSetelah)} <LencanaStatus status={statusSetelah} />
          </span>
        </div>

        {minus && (
          <CatatanStatus status="neg">
            {konfirmasiMinus
              ? 'Pengeluaran ini membuat saldo minus. Tekan tombol lagi untuk tetap menyimpan.'
              : 'Pengeluaran ini akan membuat saldo minus.'}
          </CatatanStatus>
        )}

        {galat && (
          <p className="galat" role="alert">
            {galat}
          </p>
        )}

        <button type="button" className="btn" disabled={menyimpan} onClick={simpan}>
          {minus && konfirmasiMinus ? 'Tetap simpan (saldo minus)' : 'Simpan'}
        </button>

        {edit && (
          <button type="button" className="btn-sekunder bahaya" onClick={hapus}>
            {konfirmasiHapus ? 'Tekan lagi untuk hapus' : 'Hapus transaksi'}
          </button>
        )}
      </footer>
    </>
  )
}
