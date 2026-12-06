import { Ikon, type NamaIkon } from './Ikon'

const TAB: { jalur: 'beranda' | 'transaksi' | 'salin'; label: string; ikon: NamaIkon }[] = [
  { jalur: 'beranda', label: 'Beranda', ikon: 'beranda' },
  { jalur: 'transaksi', label: 'Transaksi', ikon: 'daftar' },
  { jalur: 'salin', label: 'Salin', ikon: 'salin' }
]

export function NavBawah({
  aktif,
  tambah = false
}: {
  aktif: 'beranda' | 'transaksi' | 'salin'
  tambah?: boolean
}) {
  return (
    <nav className="nav-bawah" aria-label="Menu utama">
      <div className="dock">
        {TAB.map((tab) => (
          <a
            key={tab.jalur}
            className="nav-tombol"
            href={`#/${tab.jalur}`}
            aria-current={aktif === tab.jalur ? 'page' : undefined}
          >
            <Ikon nama={tab.ikon} ukuran={20} />
            <span>{tab.label}</span>
          </a>
        ))}
      </div>
      {tambah && (
        <a className="fab" href="#/catat/pengeluaran" aria-label="Catat transaksi">
          <Ikon nama="plus" ukuran={22} />
        </a>
      )}
    </nav>
  )
}
