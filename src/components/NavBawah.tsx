import { Ikon, type NamaIkon } from './Ikon'

const TAB: { jalur: 'beranda' | 'transaksi' | 'salin'; label: string; ikon: NamaIkon }[] = [
  { jalur: 'beranda', label: 'Beranda', ikon: 'beranda' },
  { jalur: 'transaksi', label: 'Riwayat Transaksi', ikon: 'daftar' },
  { jalur: 'salin', label: 'Salin & Ekspor', ikon: 'salin' }
]

export function NavBawah({ aktif }: { aktif: 'beranda' | 'transaksi' | 'salin' }) {
  return (
    <nav className="nav-bawah" aria-label="Menu utama">
      <div className="dock">
        {TAB.map((tab) => (
          <a
            key={tab.jalur}
            className="nav-tombol"
            href={`#/${tab.jalur}`}
            aria-label={tab.label}
            title={tab.label}
            aria-current={aktif === tab.jalur ? 'page' : undefined}
          >
            <Ikon nama={tab.ikon} ukuran={20} />
          </a>
        ))}
      </div>
    </nav>
  )
}
