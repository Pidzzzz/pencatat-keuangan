import type { CellObject, WorkSheet } from 'xlsx'
import type { DanaMasuk, Pengeluaran } from '../types'
import { urutUntukTempel } from './salin'
import { dateDariIso } from './tanggal'

export const NAMA_SHEET = 'Transaksi Rafli'
export const NAMA_KEPALA = [
  'Tanggal',
  'Jumlah',
  'Company',
  'Kategori',
  'Keterangan',
  'Foto Struk (Nota)',
  'Status Reimbust',
  'Tahun',
  'Bulan',
  'Dana dari',
  'Tanggal',
  'Jumlah',
  'Keterangan',
  'Bukti Transfer',
  'Metode'
] as const

const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const FORMAT_TANGGAL = 'd"-"mmm"-"yyyy'
const FORMAT_UANG = '[$Rp] #,##0'

// Lebar kolom mengikuti template di docs/reference.
const LEBAR_KOLOM = [
  5.13, 19.38, 14, 12.88, 19.75, 39.88, 33.88, 16.88, 5.13, 5.13, 13, 18.38, 14, 38.25, 35.25,
  11.88
]

const teks = (nilai?: string): string => String(nilai ?? '').trim()

function selTeks(nilai?: string): CellObject | null {
  const isi = teks(nilai)
  return isi ? { t: 's', v: isi } : null
}

function selTanggal(iso?: string): CellObject | null {
  const isi = teks(iso)
  if (!isi) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isi)) return { t: 's', v: isi }
  const tanggal = dateDariIso(isi)
  tanggal.setHours(12, 0, 0, 0)
  return { t: 'd', v: tanggal, z: FORMAT_TANGGAL }
}

/** Sel hyperlink asli: teks nama, target Drive. Tanpa tautan -> nama polos. */
function selFoto(nama?: string, url?: string): CellObject | null {
  const namaBersih = teks(nama)
  const urlBersih = teks(url)
  if (!namaBersih && !urlBersih) return null
  if (!urlBersih) return { t: 's', v: namaBersih }
  return {
    t: 's',
    v: namaBersih || urlBersih,
    l: { Target: urlBersih, Tooltip: namaBersih || urlBersih }
  }
}

export function namaFileXlsx(kini = new Date()): string {
  const dua = (n: number) => String(n).padStart(2, '0')
  return `pencatat-keuangan-${kini.getFullYear()}${dua(kini.getMonth() + 1)}${dua(kini.getDate())}.xlsx`
}

/**
 * Membuat berkas .xlsx baru berformat sheet "Transaksi Rafli".
 * Pustaka SheetJS dimuat malas di sini agar bundel awal tidak membengkak.
 * Berkas master pengguna tidak pernah dibaca atau ditulis.
 */
export async function buatBerkasXlsx(
  pengeluaran: Pengeluaran[],
  danaMasuk: DanaMasuk[]
): Promise<ArrayBuffer> {
  const XLSX = await import('xlsx')
  const keluar = urutUntukTempel(pengeluaran)
  const masuk = urutUntukTempel(danaMasuk)
  const jumlahBaris = Math.max(keluar.length, masuk.length)
  const barisAkhir = 4 + jumlahBaris

  const ws: WorkSheet = {}

  ws['B2'] = { t: 's', v: 'Pengeluaran' }
  ws['L2'] = { t: 's', v: 'Dana Masuk' }

  if (jumlahBaris > 0) {
    const totalKeluar = keluar.reduce((total, x) => total + x.jumlah, 0)
    const totalMasuk = masuk.reduce((total, x) => total + x.jumlah, 0)
    ws['C3'] = { t: 'n', f: `SUBTOTAL(9,C5:C${barisAkhir})`, v: totalKeluar }
    ws['M3'] = { t: 'n', f: `SUBTOTAL(9,M5:M${barisAkhir})`, v: totalMasuk }
  }

  // Baris 4: kepala kolom A-P persis template. A4 memang kosong.
  NAMA_KEPALA.forEach((judul, i) => {
    const alamat = `${String.fromCharCode(66 + i)}4`
    ws[alamat] = { t: 's', v: judul }
  })

  for (let i = 0; i < jumlahBaris; i += 1) {
    const baris = 5 + i
    const keluarBaris = keluar[i]
    const masukBaris = masuk[i]

    ws[`A${baris}`] = { t: 'n', v: i + 1 }

    if (keluarBaris) {
      const tanggal = selTanggal(keluarBaris.tanggal)
      if (tanggal) ws[`B${baris}`] = tanggal
      ws[`C${baris}`] = { t: 'n', v: keluarBaris.jumlah, z: FORMAT_UANG }
      const company = selTeks(keluarBaris.company)
      if (company) ws[`D${baris}`] = company
      const kategori = selTeks(keluarBaris.kategori)
      if (kategori) ws[`E${baris}`] = kategori
      const keterangan = selTeks(keluarBaris.keterangan)
      if (keterangan) ws[`F${baris}`] = keterangan
      const foto = selFoto(keluarBaris.fotoNama, keluarBaris.fotoUrl)
      if (foto) ws[`G${baris}`] = foto
      ws[`H${baris}`] = { t: 'b', v: Boolean(keluarBaris.statusReimburse) }
      ws[`I${baris}`] = {
        t: 'n',
        f: `YEAR(B${baris})`,
        v: dateDariIso(keluarBaris.tanggal).getFullYear()
      }
      ws[`J${baris}`] = {
        t: 'n',
        f: `MONTH(B${baris})`,
        v: dateDariIso(keluarBaris.tanggal).getMonth() + 1
      }
      // K sengaja dibiarkan kosong.
    }

    if (masukBaris) {
      const tanggal = selTanggal(masukBaris.tanggal)
      if (tanggal) ws[`L${baris}`] = tanggal
      ws[`M${baris}`] = { t: 'n', v: masukBaris.jumlah, z: FORMAT_UANG }
      const keterangan = selTeks(masukBaris.keterangan)
      if (keterangan) ws[`N${baris}`] = keterangan
      const bukti = selFoto(masukBaris.buktiNama, masukBaris.buktiUrl)
      if (bukti) ws[`O${baris}`] = bukti
      const metode = selTeks(masukBaris.metode)
      if (metode) ws[`P${baris}`] = metode
    }
  }

  ws['!ref'] = `A1:P${Math.max(4, barisAkhir)}`
  ws['!cols'] = LEBAR_KOLOM.map((wch) => ({ wch }))

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, NAMA_SHEET)

  return XLSX.write(wb, {
    bookType: 'xlsx',
    type: 'array',
    cellDates: true,
    compression: true
  })
}

export async function unduhXlsx(pengeluaran: Pengeluaran[], danaMasuk: DanaMasuk[]): Promise<void> {
  const isi = await buatBerkasXlsx(pengeluaran, danaMasuk)
  const blob = new Blob([isi], { type: MIME_XLSX })
  const url = URL.createObjectURL(blob)
  const tautan = document.createElement('a')
  tautan.href = url
  tautan.download = namaFileXlsx()
  document.body.appendChild(tautan)
  tautan.click()
  tautan.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
