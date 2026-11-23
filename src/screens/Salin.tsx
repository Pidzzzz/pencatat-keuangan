import { useEffect, useRef, useState } from 'react'
import { db } from '../db'
import { ambilTertunda, blokDanaMasuk, blokPengeluaran } from '../lib/salin'
import { salinTeks } from '../lib/klipboard'
import { unduhXlsx } from '../lib/xlsx'
import { useData } from '../hooks/useData'
import { usePesanSementara } from '../hooks/usePesan'
import { NavBawah } from '../components/NavBawah'
import { LayarMemuat } from '../components/Layar'

function KartuBlok({
  judul,
  subjudul,
  jumlahBaris,
  teks,
  labelTombol,
  tersalin,
  onSalin
}: {
  judul: string
  subjudul: string
  jumlahBaris: number
  teks: string
  labelTombol: string
  tersalin: boolean
  onSalin: () => void
}) {
  const pratinjau = (teks.split('\n')[0] ?? '').replace(/\t/g, '   ')
  return (
    <div className="blok-salin">
      <div className="blok-kepala">
        <b>{judul}</b>
        <span>{jumlahBaris} baris</span>
      </div>
      <div className="blok-sub">{subjudul}</div>
      <div className="pratinjau">{pratinjau || '(kosong)'}</div>
      <button
        type="button"
        className="btn-sekunder"
        disabled={jumlahBaris === 0}
        onClick={onSalin}
      >
        {tersalin ? 'Tersalin' : labelTombol}
      </button>
    </div>
  )
}

export function Salin() {
  const { pengaturan, pengeluaran, danaMasuk, siap } = useData()
  const [tersalin, setTersalin] = useState<string | null>(null)
  const [gagal, setGagal] = useState<{ judul: string; teks: string } | null>(null)
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [mengunduh, setMengunduh] = useState(false)
  const [galatUnduh, setGalatUnduh] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [pesan, tampilPesan] = usePesanSementara()

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  if (!siap || !pengaturan) return <LayarMemuat />

  const tertunda = ambilTertunda(pengeluaran, danaMasuk)
  const tertundaPengeluaran = tertunda.pengeluaran
  const tertundaDanaMasuk = tertunda.danaMasuk

  const teks1 = blokPengeluaran(tertundaPengeluaran, pengaturan.formatTanggal)
  const teks2 = blokDanaMasuk(tertundaDanaMasuk, pengaturan.formatTanggal)
  const totalTertunda = tertundaPengeluaran.length + tertundaDanaMasuk.length

  function kilat(kunci: string) {
    setTersalin(kunci)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setTersalin(null), 1600)
  }

  async function salin(kunci: string, judul: string, teks: string) {
    const berhasil = await salinTeks(teks)
    if (!berhasil) {
      setGagal({ judul, teks })
      return
    }
    setGagal(null)
    kilat(kunci)
  }

  async function unduh() {
    if (mengunduh || totalTertunda === 0) return
    setMengunduh(true)
    setGalatUnduh('')
    try {
      await unduhXlsx(tertundaPengeluaran, tertundaDanaMasuk)
      tampilPesan('Berkas .xlsx diunduh. Baris belum ditandai tersalin.')
    } catch (error) {
      setGalatUnduh(`Gagal membuat .xlsx: ${(error as Error).message}`)
    } finally {
      setMengunduh(false)
    }
  }

  async function tandaiSudahDitempel() {
    if (!konfirmasi) {
      setKonfirmasi(true)
      return
    }
    try {
      await db.transaction('rw', db.pengeluaran, db.danaMasuk, async () => {
        await db.pengeluaran.toCollection().modify({ sudahDisalin: true })
        await db.danaMasuk.toCollection().modify({ sudahDisalin: true })
      })
      setKonfirmasi(false)
      tampilPesan('Baris ditandai sudah ditempel dan tidak akan disalin lagi.')
    } catch {
      tampilPesan('Gagal menandai baris. Coba lagi.')
    }
  }

  return (
    <>
      <main className="layar">
        <header className="kepala">
          <h1>Salin ke Excel</h1>
          <p className="sub">
            Tempel ke sheet <b>Transaksi Rafli</b> di baris kosong pertama, atau unduh berkas
            .xlsx baru.{' '}
            {totalTertunda
              ? `${tertundaPengeluaran.length} pengeluaran dan ${tertundaDanaMasuk.length} dana masuk belum disalin.`
              : 'Semua transaksi sudah ditandai tersalin.'}
          </p>
        </header>

        <KartuBlok
          judul="Blok 1 · Pengeluaran"
          subjudul="Kolom B sampai H"
          jumlahBaris={tertundaPengeluaran.length}
          teks={teks1}
          labelTombol="Salin blok 1"
          tersalin={tersalin === 'b1'}
          onSalin={() => salin('b1', 'Blok 1 · Pengeluaran', teks1)}
        />
        <KartuBlok
          judul="Blok 2 · Dana masuk"
          subjudul="Kolom L sampai P"
          jumlahBaris={tertundaDanaMasuk.length}
          teks={teks2}
          labelTombol="Salin blok 2"
          tersalin={tersalin === 'b2'}
          onSalin={() => salin('b2', 'Blok 2 · Dana masuk', teks2)}
        />

        {gagal && (
          <div className="blok-salin">
            <div className="blok-kepala">
              <b>{gagal.judul}</b>
              <span>salin manual</span>
            </div>
            <p className="sub">
              Browser menolak akses clipboard. Tekan lama di kotak berikut, pilih semua, lalu salin.
            </p>
            <textarea
              className="kotak-salin"
              readOnly
              rows={4}
              value={gagal.teks}
              onFocus={(e) => e.currentTarget.select()}
            />
          </div>
        )}

        <p className="catatan-kecil">
          Kolom A, I, dan J berisi rumus; kolom K dibiarkan kosong. Berkas .xlsx selalu dibuat baru
          dan tidak pernah mengubah berkas master. Salin kedua blok, tempel, lalu tekan “Sudah
          ditempel” sebelum menambah transaksi baru agar urutan baris tetap sejajar.
        </p>
      </main>

      <footer className="bilah-bawah">
        {pesan && <p className="pesan">{pesan}</p>}
        {galatUnduh && (
          <p className="galat" role="alert">
            {galatUnduh}
          </p>
        )}
        {konfirmasi && (
          <div className="catatan netral">
            Pastikan kedua blok sudah ditempel atau .xlsx sudah diunduh. Setelah ditandai, baris ini
            tidak muncul lagi di blok salin.
          </div>
        )}
        <button
          type="button"
          className="btn-sekunder"
          disabled={totalTertunda === 0 || mengunduh}
          onClick={unduh}
        >
          {mengunduh ? 'Menyiapkan .xlsx…' : 'Unduh .xlsx'}
        </button>
        <button
          type="button"
          className="btn"
          disabled={totalTertunda === 0}
          onClick={tandaiSudahDitempel}
        >
          {konfirmasi ? 'Tekan lagi: tandai sudah ditempel' : 'Sudah ditempel'}
        </button>
      </footer>
      <NavBawah aktif="salin" />
    </>
  )
}
