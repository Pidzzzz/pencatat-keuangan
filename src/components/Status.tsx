import type { ReactNode } from 'react'
import { LABEL_STATUS, type StatusSaldo } from '../lib/saldo'

export function LencanaStatus({ status }: { status: StatusSaldo }) {
  return <span className={`lencana ${status}`}>{LABEL_STATUS[status]}</span>
}

export function CatatanStatus({
  status,
  children
}: {
  status: StatusSaldo
  children: ReactNode
}) {
  return (
    <div className={`catatan ${status}`} role={status === 'neg' ? 'alert' : undefined}>
      {children}
    </div>
  )
}
