import { Ikon, type NamaIkon } from './Ikon'

const TAB: { jalur: 'beranda' | 'transaksi' | 'salin'; label: string; ikon: NamaIkon }[] = [
  { jalur: 'beranda', label: 'Beranda', ikon: 'beranda' },
  { jalur: 'transaksi', label: 'Transaksi', ikon: 'transaksi' },
  { jalur: 'salin', label: 'Salin', ikon: 'salin' }
]

export function NavBawah({ aktif }: { aktif: 'beranda' | 'transaksi' | 'salin' }) {
  return (
    <nav className="nav-bawah" aria-label="Menu utama">
      {TAB.map((tab) => (
        <a
          key={tab.jalur}
          className="nav-tombol"
          href={`#/${tab.jalur}`}
          aria-current={aktif === tab.jalur ? 'page' : undefined}
        >
          <Ikon nama={tab.ikon} />
          <span>{tab.label}</span>
        </a>
      ))}
    </nav>
  )
}

export function TombolTambah() {
  return (
    <a className="fab" href="#/catat/pengeluaran" aria-label="Catat transaksi">
      <Ikon nama="plus" />
    </a>
  )
}
