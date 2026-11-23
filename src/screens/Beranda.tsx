import { formatRupiah } from '../lib/uang'
import { pesanStatus } from '../lib/saldo'
import { selisihHari, labelBulanSekarang } from '../lib/tanggal'
import { gabungTransaksi } from '../lib/transaksi'
import { keJalur } from '../lib/router'
import { useData } from '../hooks/useData'
import { KartuSaldo } from '../components/KartuSaldo'
import { CatatanStatus } from '../components/Status'
import { ItemTransaksi } from '../components/ItemTransaksi'
import { NavBawah, TombolTambah } from '../components/NavBawah'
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
          <div className="sub">{labelBulanSekarang()}</div>
          <div className="kepala-baris">
            <h1>Sisa saldo</h1>
            <a className="tautan-kecil" href="#/pengaturan">
              Pengaturan
            </a>
          </div>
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
      <TombolTambah />
      <NavBawah aktif="beranda" />
    </>
  )
}
