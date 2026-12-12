import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { db, simpanPengaturan } from '../db'
import type { FormatTanggal, MasterData } from '../types'
import { keJalur } from '../lib/router'
import { angkaDariInput } from '../lib/uang'
import { hariIni, selisihHari } from '../lib/tanggal'
import {
  buatCadangan,
  namaFileCadangan,
  unduhTeks,
  uraiCadangan,
  type Cadangan
} from '../lib/cadangan'
import { hapusSemuaTransaksi } from '../lib/hapus'
import { useData } from '../hooks/useData'
import { usePesanSementara } from '../hooks/usePesan'
import { Segmen } from '../components/Segmen'
import { LayarMemuat } from '../components/Layar'

export function PengaturanLayar() {
  const { pengaturan, pengeluaran, danaMasuk, siap } = useData()
  const [pesan, tampilPesan] = usePesanSementara()
  const [saldoAwal, setSaldoAwal] = useState(pengaturan?.saldoAwal ?? 0)
  const [batas, setBatas] = useState(pengaturan?.batasPeringatan ?? 0)
  const [impor, setImpor] = useState<{ data: Cadangan; nama: string } | null>(null)
  const [konfirmasiImpor, setKonfirmasiImpor] = useState(false)
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false)
  const [galatImpor, setGalatImpor] = useState('')
  const [memproses, setMemproses] = useState(false)
  const inputFile = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!pengaturan) return
    setSaldoAwal(pengaturan.saldoAwal)
    setBatas(pengaturan.batasPeringatan)
  }, [pengaturan?.saldoAwal, pengaturan?.batasPeringatan, pengaturan])

  if (!siap || !pengaturan) return <LayarMemuat />

  async function simpanAngka() {
    if (saldoAwal < 0 || batas < 0) {
      tampilPesan('Angka tidak boleh negatif.')
      return
    }
    try {
      await simpanPengaturan({ saldoAwal, batasPeringatan: batas })
      tampilPesan('Saldo awal dan batas peringatan tersimpan.')
    } catch {
      tampilPesan('Gagal menyimpan pengaturan.')
    }
  }

  async function ubahMaster(kunci: keyof MasterData, daftar: string[]) {
    try {
      await simpanPengaturan({ master: { ...pengaturan!.master, [kunci]: daftar } })
      tampilPesan('Daftar master diperbarui.')
    } catch {
      tampilPesan('Gagal menyimpan daftar.')
    }
  }

  async function ubahFormat(nilai: FormatTanggal) {
    try {
      await simpanPengaturan({ formatTanggal: nilai })
      tampilPesan('Format tanggal tempel diperbarui.')
    } catch {
      tampilPesan('Gagal menyimpan format tanggal.')
    }
  }

  async function ekspor() {
    try {
      const pengaturanTerbaru = { ...pengaturan!, cadanganTerakhir: hariIni() }
      const isi = JSON.stringify(
        buatCadangan(pengaturanTerbaru, pengeluaran, danaMasuk),
        null,
        2
      )
      unduhTeks(namaFileCadangan(), isi)
      await simpanPengaturan({ cadanganTerakhir: pengaturanTerbaru.cadanganTerakhir })
      tampilPesan('Cadangan JSON diunduh.')
    } catch {
      tampilPesan('Gagal membuat cadangan.')
    }
  }

  async function pilihFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setGalatImpor('')
    setKonfirmasiImpor(false)
    try {
      const data = uraiCadangan(await file.text())
      setImpor({ data, nama: file.name })
    } catch (error) {
      setImpor(null)
      setGalatImpor((error as Error).message)
    }
  }

  async function terapkanImpor() {
    if (!impor || memproses) return
    if (!konfirmasiImpor) {
      setKonfirmasiImpor(true)
      return
    }
    setMemproses(true)
    setGalatImpor('')
    try {
      await db.transaction('rw', db.pengeluaran, db.danaMasuk, db.pengaturan, async () => {
        await db.pengeluaran.clear()
        await db.danaMasuk.clear()
        if (impor.data.pengeluaran.length) await db.pengeluaran.bulkAdd(impor.data.pengeluaran)
        if (impor.data.danaMasuk.length) await db.danaMasuk.bulkAdd(impor.data.danaMasuk)
        await db.pengaturan.put({ ...impor.data.pengaturan, cadanganTerakhir: hariIni() })
      })
      setImpor(null)
      setKonfirmasiImpor(false)
      tampilPesan('Cadangan dipulihkan.')
    } catch (error) {
      setGalatImpor(`Gagal memulihkan cadangan: ${(error as Error).message}`)
    } finally {
      setMemproses(false)
    }
  }

  async function hapusSemua() {
    if (memproses) return
    if (!konfirmasiHapus) {
      setKonfirmasiHapus(true)
      return
    }
    setMemproses(true)
    try {
      await hapusSemuaTransaksi()
      setKonfirmasiHapus(false)
      tampilPesan('Semua transaksi dihapus.')
    } catch (error) {
      setKonfirmasiHapus(false)
      tampilPesan(`Gagal menghapus: ${(error as Error).message}`)
    } finally {
      setMemproses(false)
    }
  }

  const infoCadangan =
    pengaturan.cadanganTerakhir === null
      ? 'Data belum pernah dicadangkan.'
      : `Cadangan terakhir ${selisihHari(pengaturan.cadanganTerakhir)} hari lalu.`

  return (
    <main className="layar">
      <header className="kepala kepala-form">
        <h1>Pengaturan</h1>
        <button type="button" className="tautan-kecil" onClick={() => keJalur('beranda')}>
          Kembali
        </button>
      </header>

      {pesan && <p className="pesan">{pesan}</p>}

      <section className="bagian-pengaturan">
        <h2>Saldo &amp; peringatan</h2>
        <p className="sub">
          Saldo dihitung dari saldo awal ditambah semua dana masuk dikurangi semua pengeluaran.
          Aplikasi tidak membaca sisa Excel lama.
        </p>
        <label className="label" htmlFor="saldo-awal">
          Saldo awal (Rp)
        </label>
        <input
          id="saldo-awal"
          className="field"
          inputMode="numeric"
          value={saldoAwal ? saldoAwal.toLocaleString('id-ID') : '0'}
          onChange={(e) => setSaldoAwal(angkaDariInput(e.target.value))}
        />
        <label className="label" htmlFor="batas-peringatan">
          Batas peringatan (Rp)
        </label>
        <input
          id="batas-peringatan"
          className="field"
          inputMode="numeric"
          value={batas ? batas.toLocaleString('id-ID') : '0'}
          onChange={(e) => setBatas(angkaDariInput(e.target.value))}
        />
        <button type="button" className="btn-sekunder" onClick={simpanAngka}>
          Simpan saldo &amp; batas
        </button>
      </section>

      <section className="bagian-pengaturan">
        <h2>Format tanggal tempel</h2>
        <p className="sub">
          Dipakai saat menyalin ke Excel. ISO dikenali Excel lintas lokal; dd/mm/yyyy cocok untuk
          Excel berbahasa Indonesia.
        </p>
        <Segmen<FormatTanggal>
          label="Format tanggal tempel"
          nilai={pengaturan.formatTanggal}
          opsi={[
            { nilai: 'iso', label: 'ISO 2026-11-23' },
            { nilai: 'dmy', label: 'dd/mm/yyyy' }
          ]}
          onPilih={ubahFormat}
        />
      </section>

      <DaftarMaster
        judul="Company"
        daftar={pengaturan.master.company}
        wajibSatu
        onUbah={(daftar) => ubahMaster('company', daftar)}
      />
      <DaftarMaster
        judul="Kategori"
        daftar={pengaturan.master.kategori}
        wajibSatu
        onUbah={(daftar) => ubahMaster('kategori', daftar)}
      />

      <section className="bagian-pengaturan">
        <h2>Cadangan data</h2>
        <p className="sub">
          {infoCadangan} Data hanya tersimpan di browser ini. Ekspor JSON sebelum membersihkan data
          browser atau mengganti perangkat.
        </p>
        <button type="button" className="btn-sekunder" onClick={ekspor}>
          Ekspor JSON
        </button>
        <button
          type="button"
          className="btn-sekunder"
          onClick={() => inputFile.current?.click()}
        >
          Impor JSON
        </button>
        <input
          ref={inputFile}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={pilihFile}
        />

        {galatImpor && (
          <p className="pesan-bahaya" role="alert">
            {galatImpor}
          </p>
        )}

        {impor && (
          <div className="kotak-impor">
            <b>{impor.nama}</b>
            <p className="sub">
              {impor.data.pengeluaran.length} pengeluaran · {impor.data.danaMasuk.length} dana
              masuk
            </p>
            {konfirmasiImpor && (
              <p className="pesan-bahaya" role="alert">
                Semua data di perangkat ini akan diganti dengan isi cadangan. Tindakan ini tidak
                bisa dibatalkan.
              </p>
            )}
            <button
              type="button"
              className="btn"
              disabled={memproses}
              onClick={terapkanImpor}
            >
              {konfirmasiImpor ? 'Tekan lagi: ganti semua data' : 'Ganti semua data'}
            </button>
          </div>
        )}
      </section>

      <section className="bagian-pengaturan">
        <h2>Hapus semua data</h2>
        <p className="sub">
          Menghapus semua pengeluaran dan dana masuk di perangkat ini. Company, kategori, saldo
          awal, dan pengaturan tetap. Tindakan ini tidak bisa dibatalkan.
        </p>
        <button
          type="button"
          className="btn-sekunder bahaya"
          disabled={memproses || pengeluaran.length + danaMasuk.length === 0}
          onClick={hapusSemua}
        >
          {konfirmasiHapus ? 'Tekan lagi: hapus semua transaksi' : 'Hapus semua transaksi'}
        </button>
      </section>

      <p className="catatan-kecil">
        Pencatat Keuangan · data lokal · tanpa akun · tanpa server
      </p>
    </main>
  )
}

function DaftarMaster({
  judul,
  daftar,
  wajibSatu = false,
  onUbah
}: {
  judul: string
  daftar: string[]
  wajibSatu?: boolean
  onUbah: (daftar: string[]) => Promise<void>
}) {
  const [baru, setBaru] = useState('')
  const [galat, setGalat] = useState('')

  async function tambah(e: FormEvent) {
    e.preventDefault()
    const nilai = baru.trim().toUpperCase()
    if (!nilai) return
    if (daftar.includes(nilai)) {
      setGalat('Sudah ada di daftar.')
      return
    }
    setGalat('')
    await onUbah([...daftar, nilai])
    setBaru('')
  }

  async function hapus(nilai: string) {
    if (wajibSatu && daftar.length <= 1) {
      setGalat('Minimal satu pilihan harus tersisa.')
      return
    }
    setGalat('')
    await onUbah(daftar.filter((x) => x !== nilai))
  }

  return (
    <section className="bagian-pengaturan">
      <h2>{judul}</h2>
      <div className="chip-daftar">
        {daftar.length === 0 ? (
          <p className="sub">Belum ada pilihan.</p>
        ) : (
          daftar.map((nilai) => (
            <span key={nilai} className="chip chip-master">
              {nilai}
              <button
                type="button"
                className="hapus-chip"
                aria-label={`Hapus ${nilai}`}
                onClick={() => hapus(nilai)}
              >
                ×
              </button>
            </span>
          ))
        )}
      </div>
      <form className="tambah-baris" onSubmit={tambah}>
        <input
          className="field"
          value={baru}
          placeholder={`Tambah ${judul.toLowerCase()}`}
          aria-label={`Tambah ${judul}`}
          onChange={(e) => setBaru(e.target.value)}
        />
        <button type="submit" className="btn-sekunder">
          Tambah
        </button>
      </form>
      {galat && <p className="pesan-bahaya">{galat}</p>}
    </section>
  )
}
