const BASE = process.env.LIVE_URL ?? 'https://pidzzzz.github.io/pencatat-keuangan/'
const ORIGIN = new URL(BASE).origin
const PREFIX = new URL(BASE).pathname

const hasil = []
const gagal = []

function catat(label, url, status, ok, bytes) {
  const baris = { label, url, status, ok, bytes }
  hasil.push(baris)
  if (!ok) gagal.push(baris)
}

async function ambil(label, url) {
  try {
    const res = await fetch(url, { redirect: 'follow', cache: 'no-store' })
    const teks = await res.text()
    catat(label, url, res.status, res.ok, Buffer.byteLength(teks))
    return { ok: res.ok, teks, url }
  } catch (error) {
    catat(label, url, 0, false, 0)
    return { ok: false, teks: '', url, error: error.message }
  }
}

function lokal(ref) {
  if (!ref || ref.startsWith('data:') || ref.startsWith('http')) return null
  const url = new URL(ref, BASE)
  if (url.origin !== ORIGIN || !url.pathname.startsWith(PREFIX)) return null
  return url.href
}

async function tungguIndex() {
  for (let percobaan = 1; percobaan <= 30; percobaan += 1) {
    try {
      const res = await fetch(BASE, { redirect: 'follow', cache: 'no-store' })
      if (res.ok) {
        const teks = await res.text()
        catat('index', BASE, res.status, true, Buffer.byteLength(teks))
        return teks
      }
      console.log(`menunggu Pages siap (${percobaan}/30): HTTP ${res.status}`)
    } catch (error) {
      console.log(`menunggu Pages siap (${percobaan}/30): ${error.message}`)
    }
    if (percobaan < 30) await new Promise((r) => setTimeout(r, 10_000))
  }
  catat('index', BASE, 0, false, 0)
  return ''
}

const html = await tungguIndex()
if (!html) {
  console.error(JSON.stringify({ base: BASE, hasil, gagal }, null, 2))
  process.exit(1)
}

const aset = new Set()
for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const url = lokal(m[1])
  if (url) aset.add(url)
}

const urlManifest = new URL('manifest.webmanifest', BASE).href
const urlRegister = new URL('registerSW.js', BASE).href
const urlSw = new URL('sw.js', BASE).href
aset.add(urlManifest)
aset.add(urlRegister)
aset.add(urlSw)

const manifest = await ambil('manifest', urlManifest)
aset.delete(urlManifest)

if (manifest.ok) {
  try {
    const data = JSON.parse(manifest.teks)
    const ikon = Array.isArray(data.icons) ? data.icons : []
    catat('manifest: nama', `${urlManifest}#nama`, 200, data.name === 'Pencatat Keuangan', 0)
    catat('manifest: tiga ikon', `${urlManifest}#ikon`, 200, ikon.length === 3, 0)
    for (const item of ikon) {
      const url = lokal(item.src)
      if (url) aset.add(url)
    }
  } catch {
    catat('manifest: JSON valid', `${urlManifest}#json`, 0, false, 0)
  }
}

for (const url of aset) {
  if (url === urlSw) {
    const sw = await ambil('service worker', url)
    if (sw.ok) {
      catat('service worker: memuat workbox', `${url}#isi`, 200, sw.teks.includes('workbox'), 0)
    }
    continue
  }
  if (url === urlRegister) {
    await ambil('register service worker', url)
    continue
  }
  await ambil('aset', url)
}

const ringkas = {
  base: BASE,
  jumlahPemeriksaan: hasil.length,
  lulus: hasil.filter((x) => x.ok).length,
  gagal: gagal.length,
  rincian: hasil
}
console.log(JSON.stringify(ringkas, null, 2))
process.exit(gagal.length === 0 ? 0 : 1)
