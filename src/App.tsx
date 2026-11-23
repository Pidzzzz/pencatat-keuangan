import { kunciRute, useRute, type Rute } from './lib/router'
import { Beranda } from './screens/Beranda'
import { Transaksi } from './screens/Transaksi'
import { Salin } from './screens/Salin'
import { FormTransaksi } from './screens/FormTransaksi'
import { PengaturanLayar } from './screens/Pengaturan'

function Layar({ rute }: { rute: Rute }) {
  switch (rute.nama) {
    case 'transaksi':
      return <Transaksi />
    case 'salin':
      return <Salin />
    case 'pengaturan':
      return <PengaturanLayar />
    case 'form':
      return <FormTransaksi jenis={rute.jenis} id={rute.id} />
    default:
      return <Beranda />
  }
}

export default function App() {
  const rute = useRute()
  return (
    <div className="app">
      <Layar key={kunciRute(rute)} rute={rute} />
    </div>
  )
}
