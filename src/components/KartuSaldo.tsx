import { formatRupiah } from '../lib/uang'
import { LABEL_STATUS, type RingkasanSaldo } from '../lib/saldo'
import { Ikon } from './Ikon'
import { LencanaStatus } from './Status'

export function KartuSaldo({ ringkasan }: { ringkasan: RingkasanSaldo }) {
  const porsiMasuk =
    ringkasan.totalDana > 0
      ? Math.round((ringkasan.totalDanaMasuk / ringkasan.totalDana) * 100)
      : 0

  return (
    <section className="kartu-saldo" aria-label="Ringkasan saldo">
      <div className="bento-hero">
        <div className="bento-kepala">
          <span className="bento-ikon" aria-hidden="true">
            <Ikon nama="keluar" ukuran={16} />
          </span>
          <span className="bento-label">Dana terpakai</span>
          <LencanaStatus status={ringkasan.status} />
        </div>
        <div className="bento-angka">{formatRupiah(ringkasan.totalPengeluaran)}</div>
        <div
          className="bento-rel"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={ringkasan.persenTerpakai}
          aria-label="Persentase dana terpakai"
        >
          <div className="bento-isi" style={{ width: `${ringkasan.persenTerpakai}%` }} />
        </div>
        <div className="bento-ket">
          {ringkasan.persenTerpakai}% dari {formatRupiah(ringkasan.totalDana)} dana
        </div>
      </div>

      <div className="bento-dua">
        <div className="bento-mini">
          <span className="badge-ikon" aria-hidden="true">
            <Ikon nama="masuk" ukuran={16} />
          </span>
          <span className="bento-label">Dana masuk</span>
          <span className="bento-nilai">{formatRupiah(ringkasan.totalDanaMasuk)}</span>
          <div className="mini-rel" aria-hidden="true">
            <div className="mini-isi" style={{ width: `${porsiMasuk}%` }} />
          </div>
          <span className="mini-ket">{porsiMasuk}% dari total dana</span>
        </div>

        <div className="bento-mini">
          <span className="badge-ikon" aria-hidden="true">
            <Ikon nama="dompet" ukuran={16} />
          </span>
          <span className="bento-label">Sisa saldo</span>
          <span className="bento-nilai">{formatRupiah(ringkasan.saldo)}</span>
          <span className="mini-ket">Status: {LABEL_STATUS[ringkasan.status]}</span>
        </div>
      </div>
    </section>
  )
}
