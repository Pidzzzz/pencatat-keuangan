/** Salin teks ke clipboard, dengan cadangan execCommand untuk browser lama. */
export async function salinTeks(teks: string): Promise<boolean> {
  if (!teks) return false

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(teks)
      return true
    }
  } catch {
    // lanjut ke cara cadangan
  }

  try {
    const area = document.createElement('textarea')
    area.value = teks
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.top = '-1000px'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    area.setSelectionRange(0, teks.length)
    const berhasil = document.execCommand('copy')
    area.remove()
    return berhasil
  } catch {
    return false
  }
}
