import { useState, type FormEvent } from 'react'
import { SESSION_TYPE_LABELS, type Session, type SessionType } from './types'

type Draft = Omit<Session, 'id' | 'createdAt' | 'roundsFired'> & { roundsFired: string }

function today(): string {
  const d = new Date()
  const offset = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - offset).toISOString().slice(0, 10)
}

function emptyDraft(previous?: Session): Draft {
  return {
    date: today(),
    type: 'harjoitus',
    location: previous?.location ?? '',
    firearm: previous?.firearm ?? '',
    caliber: previous?.caliber ?? '',
    roundsFired: '',
    notes: '',
  }
}

interface Props {
  previous?: Session
  onSave: (session: Session) => void
}

export function SessionForm({ previous, onSave }: Props) {
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(previous))

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const rounds = Number.parseInt(draft.roundsFired, 10)
    onSave({
      ...draft,
      roundsFired: draft.type !== 'kuivaharjoittelu' && Number.isFinite(rounds) && rounds > 0 ? rounds : 0,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    })
    setDraft((d) => ({ ...emptyDraft(), location: d.location, firearm: d.firearm, caliber: d.caliber }))
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Uusi harjoituskerta</h2>

      <div className="row">
        <label>
          Päivämäärä
          <input type="date" required value={draft.date} onChange={(e) => update('date', e.target.value)} />
        </label>
        <label>
          Tyyppi
          <select value={draft.type} onChange={(e) => update('type', e.target.value as SessionType)}>
            {Object.entries(SESSION_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Paikka
        <input
          type="text"
          placeholder="esim. Hyvinkään ampumarata"
          value={draft.location}
          onChange={(e) => update('location', e.target.value)}
        />
      </label>

      <div className="row">
        <label>
          Ase
          <input
            type="text"
            placeholder="esim. CZ Shadow 2"
            value={draft.firearm}
            onChange={(e) => update('firearm', e.target.value)}
          />
        </label>
        <label>
          Kaliiperi
          <input
            type="text"
            placeholder="esim. 9mm"
            value={draft.caliber}
            onChange={(e) => update('caliber', e.target.value)}
          />
        </label>
      </div>

      <label>
        Ammutut patruunat
        <input
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="0"
          disabled={draft.type === 'kuivaharjoittelu'}
          value={draft.type === 'kuivaharjoittelu' ? '' : draft.roundsFired}
          onChange={(e) => update('roundsFired', e.target.value)}
        />
      </label>

      <label>
        Muistiinpanot ja fiilikset
        <textarea
          rows={4}
          placeholder="Mikä meni hyvin? Mitä pitää treenata seuraavaksi?"
          value={draft.notes}
          onChange={(e) => update('notes', e.target.value)}
        />
      </label>

      <button type="submit" className="primary">
        Tallenna
      </button>
    </form>
  )
}
