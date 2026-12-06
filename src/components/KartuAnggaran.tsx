import { formatRingkas } from '../lib/uang'
import type { RingkasanSaldo } from '../lib/saldo'
import type { Pengeluaran } from '../types'

const EMOJI: Record<string, string> = {
  ATK: '📎',
  BENSIN: '⛽',
  'UPAH HELPER': '👷',
  KONSUMSI: '🍜',
  'SEWA MOTOR': '🏍️',
  TRANSPORTASI: '🚌',
  'SEWA KOSAN': '🏠',
  'KIRIM PERANGKAT': '📦',
  PENGINAPAN: '🛏️',
  'LAIN-LAIN': '🧾',
  'SERVICE MOTOR': '🔧'
}

const WARNA = ['#7CEAD8', '#896DF8', '#FF8A65']

export function KartuAnggaran({
  ringkasan,
  pengeluaran,
  jumlahTransaksi
}: {
  ringkasan: RingkasanSaldo
  pengeluaran: Pengeluaran[]
  jumlahTransaksi: number
}) {
  const perKategori = new Map<string, number>()
  for (const baris of pengeluaran) {
    perKategori.set(baris.kategori, (perKategori.get(baris.kategori) ?? 0) + baris.jumlah)
  }
  const kategori = [...perKategori.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([nama]) => nama)

  return (
    <section className="kartu-anggaran" aria-label="Budget terpakai">
      <div className="anggaran-atas">
        <span className="anggaran-label">
          <span className="anggaran-tanda" aria-hidden="true" />
          Budget Terpakai
        </span>
        <div className="anggaran-chip">
          {kategori.map((nama, i) => (
            <span key={nama} title={nama} style={{ background: WARNA[i % WARNA.length] }}>
              {EMOJI[nama] ?? '🧾'}
            </span>
          ))}
        </div>
      </div>

      <div className="anggaran-tengah">
        <p className="anggaran-rasio">
          <b>{formatRingkas(ringkasan.totalPengeluaran)}</b>
          <span>/{formatRingkas(ringkasan.totalDana)}</span>
        </p>
        <p className="anggaran-hitung">
          <b>{jumlahTransaksi}+</b>
          <span>Transaksi</span>
        </p>
      </div>

      <div
        className="anggaran-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={ringkasan.persenTerpakai}
        aria-label="Persentase budget terpakai"
      >
        <div className="anggaran-isi" style={{ width: `${ringkasan.persenTerpakai}%` }} />
      </div>
    </section>
  )
}
