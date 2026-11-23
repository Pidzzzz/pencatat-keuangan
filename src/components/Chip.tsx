import type { ReactNode } from 'react'

export function Chip({
  aktif,
  onClick,
  children
}: {
  aktif: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button type="button" className="chip" aria-pressed={aktif} onClick={onClick}>
      {children}
    </button>
  )
}

export function BarisChip({
  label,
  gulir = false,
  children
}: {
  label: string
  gulir?: boolean
  children: ReactNode
}) {
  return (
    <div className={gulir ? 'baris-chip gulir' : 'baris-chip'} role="group" aria-label={label}>
      {children}
    </div>
  )
}
