import { formatRupiah } from '../lib/uang'
import { pesanStatus } from '../lib/saldo'
import { selisihHari, labelBulanSekarang } from '../lib/tanggal'
import { gabungTransaksi } from '../lib/transaksi'
import { keJalur } from '../lib/router'
import { useData } from '../hooks/useData'
import { Ikon } from '../components/Ikon'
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
                PK
              </span>
              <span>
                <span className="sapaan-kecil">Halo,</span>
                <span className="sapaan-nama">Pencatat!</span>
              </span>
            </div>
            <div className="kepala-aksi">
              <a className="tombol-ikon" href="#/pengaturan" aria-label="Pengaturan">
                <Ikon nama="setelan" ukuran={18} />
              </a>
              <a className="tombol-ikon" href="#/transaksi" aria-label="Lihat semua transaksi">
                <Ikon nama="daftar" ukuran={18} />
              </a>
              <a className="tombol-ikon" href="#/salin" aria-label="Salin dan ekspor data">
                <Ikon nama="unduh" ukuran={18} />
                <span className="titik" aria-hidden="true" />
              </a>
            </div>
          </div>
          <p className="eyebrow">{labelBulanSekarang()}</p>
          <h1>Catatan Keuangan</h1>
          <p className="sub">
            {ringkasan.status === 'neg' ? 'Saldo minus ' : 'Sisa saldo '}
            <b>{formatRupiah(ringkasan.saldo)}</b> saat ini.
          </p>
        </header>

        <KartuSaldo ringkasan={ringkasan} />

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
              />
            ))
          )}
        </section>
      </main>
      <NavBawah aktif="beranda" tambah />
    </>
  )
}
