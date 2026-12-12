import type { BarisTransaksi } from '../lib/transaksi'
import { formatRupiah } from '../lib/uang'
import { Ikon } from './Ikon'

export function ItemTransaksi({
  baris,
  onBuka,
  onHapus
}: {
  baris: BarisTransaksi
  onBuka: () => void
  onHapus?: () => void
}) {
  const keluar = baris.jenis === 'pengeluaran'

  function hapus() {
    if (window.confirm(`Hapus "${baris.judul}"? Tindakan ini tidak bisa dibatalkan.`)) {
      onHapus?.()
    }
  }

  return (
    <div className="baris-bungkus">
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
      {onHapus && (
        <button
          type="button"
          className="baris-hapus"
          aria-label={`Hapus ${baris.judul}`}
          title="Hapus"
          onClick={hapus}
        >
          <Ikon nama="sampah" ukuran={14} />
        </button>
      )}
    </div>
  )
}
