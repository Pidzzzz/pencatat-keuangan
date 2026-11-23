import type { BarisTransaksi } from '../lib/transaksi'
import { formatRupiah } from '../lib/uang'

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
      <span className="baris-kiri">
        <b>{baris.judul}</b>
        <small>{baris.sub}</small>
      </span>
      <span className={keluar ? 'baris-jumlah keluar' : 'baris-jumlah masuk'}>
        {keluar ? '-' : '+'}
        {formatRupiah(baris.jumlah)}
      </span>
    </button>
  )
}
