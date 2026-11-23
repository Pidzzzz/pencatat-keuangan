import { useEffect, useRef, useState } from 'react'

export function usePesanSementara(): [string, (teks: string) => void] {
  const [pesan, setPesan] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  function tampil(teks: string) {
    setPesan(teks)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setPesan(''), 2500)
  }

  return [pesan, tampil]
}
