export function LayarMemuat() {
  return (
    <main className="layar">
      <p className="kosong">Memuat data…</p>
    </main>
  )
}

export function LayarKosong({ pesan }: { pesan: string }) {
  return (
    <main className="layar">
      <p className="kosong">{pesan}</p>
      <p className="kosong">
        <a className="tautan-kecil" href="#/transaksi">
          Kembali ke daftar transaksi
        </a>
      </p>
    </main>
  )
}
