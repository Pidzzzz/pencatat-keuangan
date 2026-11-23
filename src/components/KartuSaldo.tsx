import { formatRupiah } from '../lib/uang'
import type { RingkasanSaldo } from '../lib/saldo'
import { LencanaStatus } from './Status'

export function KartuSaldo({ ringkasan }: { ringkasan: RingkasanSaldo }) {
  return (
    <section className="kartu-saldo" aria-label="Sisa saldo saat ini">
      <div className="ks-kepala">
        <span className="ks-label">Sisa saldo saat ini</span>
        <LencanaStatus status={ringkasan.status} />
      </div>
      <div className="ks-angka">{formatRupiah(ringkasan.saldo)}</div>
      <div
        className="ks-rel"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={ringkasan.persenTerpakai}
        aria-label="Persentase dana terpakai"
      >
        <div className="ks-isi" style={{ width: `${ringkasan.persenTerpakai}%` }} />
      </div>
      <div className="ks-keterangan">{ringkasan.persenTerpakai}% dana sudah terpakai</div>
      <div className="ks-kolom">
        <div>
          <div className="ks-kolom-label">Dana masuk</div>
          <div className="ks-kolom-nilai masuk">{formatRupiah(ringkasan.totalDanaMasuk)}</div>
        </div>
        <div>
          <div className="ks-kolom-label">Pengeluaran</div>
          <div className="ks-kolom-nilai keluar">{formatRupiah(ringkasan.totalPengeluaran)}</div>
        </div>
      </div>
    </section>
  )
}
