export interface OpsiSegmen<T extends string> {
  nilai: T
  label: string
}

export function Segmen<T extends string>({
  label,
  nilai,
  opsi,
  onPilih,
  nonaktif = false,
  aksen = 'lime'
}: {
  label: string
  nilai: T
  opsi: OpsiSegmen<T>[]
  onPilih: (nilai: T) => void
  nonaktif?: boolean
  aksen?: 'lime' | 'mint'
}) {
  return (
    <div className={aksen === 'mint' ? 'segmen aksen-mint' : 'segmen'} role="group" aria-label={label}>
      {opsi.map((o) => (
        <button
          key={o.nilai}
          type="button"
          aria-pressed={nilai === o.nilai}
          disabled={nonaktif}
          onClick={() => onPilih(o.nilai)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
