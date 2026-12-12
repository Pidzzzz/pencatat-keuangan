import type { ReactNode } from 'react'
import { formatRupiah } from '../lib/uang'
import { LABEL_STATUS, type RingkasanSaldo } from '../lib/saldo'
import type { Pengeluaran } from '../types'
import { Ikon, type NamaIkon } from './Ikon'

export function KartuSaldo({
  ringkasan,
  pengeluaran
}: {
  ringkasan: RingkasanSaldo
  pengeluaran: Pengeluaran[]
}) {
  const porsiMasuk =
    ringkasan.totalDana > 0
      ? Math.round((ringkasan.totalDanaMasuk / ringkasan.totalDana) * 100)
      : 0

  const belumReimburse = pengeluaran.filter((x) => !x.statusReimburse)
  const nominalBelum = belumReimburse.reduce((total, x) => total + x.jumlah, 0)
  const persenBelum =
    ringkasan.totalPengeluaran > 0
      ? Math.round((nominalBelum / ringkasan.totalPengeluaran) * 100)
      : 0

  return (
    <section className="kartu-saldo" aria-label="Ringkasan saldo">
      <Bento
        ragam="lime"
        ikon="keluar"
        tag="Total"
        tagKelas="gelap"
        judul={
          <>
            Dana
            <br />
            Terpakai
          </>
        }
        sub={formatRupiah(ringkasan.totalPengeluaran)}
        persen={ringkasan.persenTerpakai}
      />
      <Bento
        ikon="masuk"
        tag="+ Masuk"
        tagKelas="mint"
        href="#/catat/dana-masuk"
        ariaLabel="Tambah dana masuk"
        judul={
          <>
            Dana
            <br />
            Masuk
          </>
        }
        sub={formatRupiah(ringkasan.totalDanaMasuk)}
        persen={porsiMasuk}
      />
      <Bento
        ikon="dompet"
        tag={LABEL_STATUS[ringkasan.status]}
        judul={
          <>
            Sisa
            <br />
            Saldo
          </>
        }
        sub={formatRupiah(ringkasan.saldo)}
        persen={100 - ringkasan.persenTerpakai}
      />
      <Bento
        ikon="daftar"
        tag={`${belumReimburse.length} catatan`}
        judul={
          <>
            Status
            <br />
            Reimburse
          </>
        }
        sub={formatRupiah(nominalBelum)}
        persen={persenBelum}
      />
    </section>
  )
}

function Bento({
  ragam,
  ikon,
  tag,
  tagKelas,
  href,
  ariaLabel,
  judul,
  sub,
  persen
}: {
  ragam?: 'lime'
  ikon: NamaIkon
  tag: string
  tagKelas?: 'gelap' | 'mint'
  href?: string
  ariaLabel?: string
  judul: ReactNode
  sub: string
  persen: number
}) {
  const kelas = ragam === 'lime' ? 'bento-card bento-lime' : 'bento-card'
  const isi = (
    <>
      <div className="bento-atas">
        <span className={ragam === 'lime' ? 'bento-badge gelap' : 'bento-badge'} aria-hidden="true">
          <Ikon nama={ikon} ukuran={16} />
        </span>
        <span className={tagKelas ? `bento-tag ${tagKelas}` : 'bento-tag'}>{tag}</span>
      </div>
      <div>
        <h3 className="bento-judul">{judul}</h3>
        <p className="bento-sub">{sub}</p>
        <div className="bento-progres">
          <div
            className="bento-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, Math.max(0, persen))}
            aria-label={typeof judul === 'string' ? judul : 'Progres'}
          >
            <div className="bento-bar" style={{ width: `${Math.min(100, Math.max(0, persen))}%` }} />
          </div>
          <span className="bento-persen">{persen}%</span>
        </div>
      </div>
    </>
  )

  if (href) {
    return (
      <a className={`${kelas} bento-tautan`} href={href} aria-label={ariaLabel}>
        {isi}
      </a>
    )
  }

  return <div className={kelas}>{isi}</div>
}
