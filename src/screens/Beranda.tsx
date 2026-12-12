import { formatRupiah } from '../lib/uang'
import { pesanStatus } from '../lib/saldo'
import { hariIni, selisihHari, tanggalTempel } from '../lib/tanggal'
import { gabungTransaksi } from '../lib/transaksi'
import { hapusTransaksi } from '../lib/hapus'
import { keJalur } from '../lib/router'
import { useData } from '../hooks/useData'
import { Ikon } from '../components/Ikon'
import { KartuAnggaran } from '../components/KartuAnggaran'
import { KartuSaldo } from '../components/KartuSaldo'
import { CatatanStatus } from '../components/Status'
import { ItemTransaksi } from '../components/ItemTransaksi'
import { NavBawah } from '../components/NavBawah'
import { LayarMemuat } from '../components/Layar'

export function Beranda() {
  const { pengaturan, pengeluaran, danaMasuk, siap, ringkasan } = useData()

  if (!siap || !pengaturan || !ringkasan) return <LayarMemuat />

  const terbaru = gabungTransaksi(pengeluaran, danaMasuk).slice(0, 4)
  const hariSejakCadangan = pengaturan.cadanganTerakhir
    ? selisihHari(pengaturan.cadanganTerakhir)
    : null
  const perluCadangan =
    hariSejakCadangan === null
      ? pengeluaran.length + danaMasuk.length > 0
      : hariSejakCadangan >= 7

  return (
    <>
      <main className="layar">
        <header className="kepala">
          <div className="kepala-baris">
            <div className="sapaan">
              <span className="avatar" aria-hidden="true">
                <span className="avatar-dalam">PK</span>
              </span>
              <span>
                <span className="sapaan-kecil">Halo,</span>
                <span className="sapaan-nama">Pidzzzz!</span>
              </span>
            </div>
            <div className="kepala-aksi">
              <a className="tombol-ikon" href="#/pengaturan" aria-label="Pengaturan">
                <Ikon nama="setelan" ukuran={16} />
              </a>
              <a className="tombol-ikon" href="#/transaksi" aria-label="Riwayat transaksi">
                <Ikon nama="daftar" ukuran={16} />
              </a>
              <a className="tombol-ikon" href="#/salin" aria-label="Salin dan ekspor data">
                <Ikon nama="unduh" ukuran={16} />
                <span className="titik" aria-hidden="true" />
              </a>
            </div>
          </div>
          <h1>
            Catatan
            <br />
            Keuangan
          </h1>
          <p className="sub sub-saldo">
            <Ikon nama="dompet" ukuran={14} />
            <span>
              Sisa saldo <b>{formatRupiah(ringkasan.saldo)}</b> saat ini
            </span>
            <a className="pill-tambah-saldo" href="#/catat/dana-masuk">
              <Ikon nama="plus" ukuran={12} />
              <span>Tambah saldo</span>
            </a>
          </p>
        </header>

        <div className="aksi-cepat">
          <a className="tombol-ikon" href="#/transaksi" aria-label="Filter transaksi">
            <Ikon nama="sliders" ukuran={16} />
          </a>
          <span className="pill-periode">
            <span className="pill-periode-ikon" aria-hidden="true">
              <Ikon nama="kalender" ukuran={16} />
            </span>
            {tanggalTempel(hariIni(), 'dmy')}
          </span>
          <a className="pill-catat" href="#/catat/pengeluaran">
            <Ikon nama="plus" ukuran={14} />
            <span>Catat</span>
          </a>
        </div>

        <KartuAnggaran
          ringkasan={ringkasan}
          pengeluaran={pengeluaran}
          jumlahTransaksi={pengeluaran.length + danaMasuk.length}
        />

        <KartuSaldo ringkasan={ringkasan} pengeluaran={pengeluaran} />

        <CatatanStatus status={ringkasan.status}>
          {pesanStatus(
            ringkasan.status,
            ringkasan.saldo,
            pengaturan.batasPeringatan,
            formatRupiah
          )}
        </CatatanStatus>

        {perluCadangan && (
          <p className="catatan-kecil">
            {hariSejakCadangan === null
              ? 'Data belum pernah dicadangkan.'
              : `Cadangan terakhir ${hariSejakCadangan} hari lalu.`}{' '}
            <a href="#/pengaturan">Ekspor JSON</a>
          </p>
        )}

        <section className="bagian">
          <h2>Transaksi terbaru</h2>
          {terbaru.length === 0 ? (
            <p className="kosong">
              Belum ada transaksi. Tekan tombol + untuk mencatat pengeluaran atau dana masuk.
            </p>
          ) : (
            terbaru.map((baris) => (
              <ItemTransaksi
                key={baris.kunci}
                baris={baris}
                onBuka={() => keJalur(`ubah/${baris.jenis}/${baris.id}`)}
                onHapus={() => hapusTransaksi(baris.jenis, baris.id)}
              />
            ))
          )}
        </section>
      </main>
      <NavBawah aktif="beranda" />
    </>
  )
}
