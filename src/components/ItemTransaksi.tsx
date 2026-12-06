import type { BarisTransaksi } from '../lib/transaksi'
import { formatRupiah } from '../lib/uang'
import { Ikon } from './Ikon'

export function ItemTransaksi({
  baris,
  onBuka
}: {
  baris: BarisTransaksi
  onBuka: () => void
}) {
  const keluar = baris.jenis === 'pengeluaran'
  return (
    <button type="button" className="baris" onClick={onBuka}>
      <span className={keluar ? 'baris-ikon' : 'baris-ikon masuk'} aria-hidden="true">
        <Ikon nama={keluar ? 'keluar' : 'masuk'} ukuran={16} />
      </span>
      <span className="baris-kiri">
        <b>{baris.judul}</b>
        <small>{baris.sub}</small>
      </span>
      <span className={keluar ? 'baris-jumlah' : 'baris-jumlah masuk'}>
        {keluar ? '-' : '+'}
        {formatRupiah(baris.jumlah)}
      </span>
    </button>
  )
}
