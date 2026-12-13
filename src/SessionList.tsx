import { SESSION_TYPE_LABELS, type Session } from './types'

const dateFormat = new Intl.DateTimeFormat('fi-FI', { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' })

interface Props {
  sessions: Session[]
  onDelete: (id: string) => void
}

export function SessionList({ sessions, onDelete }: Props) {
  if (sessions.length === 0) {
    return <p className="empty">Ei vielä harjoituskertoja. Lisää ensimmäinen yllä olevalla lomakkeella.</p>
  }

  return (
    <ul className="session-list">
      {sessions.map((s) => (
        <li key={s.id} className="card session">
          <div className="session-head">
            <div>
              <strong>{dateFormat.format(new Date(s.date))}</strong>
              <span className={`badge badge-${s.type}`}>{SESSION_TYPE_LABELS[s.type]}</span>
            </div>
            <button
              type="button"
              className="link danger"
              onClick={() => {
                if (confirm('Poistetaanko tämä harjoituskerta?')) onDelete(s.id)
              }}
            >
              Poista
            </button>
          </div>
          <div className="session-meta">
            {s.location && <span>{s.location}</span>}
            {(s.firearm || s.caliber) && <span>{[s.firearm, s.caliber].filter(Boolean).join(', ')}</span>}
            {s.roundsFired > 0 && <span>{s.roundsFired} patruunaa</span>}
          </div>
          {s.notes && <p className="session-notes">{s.notes}</p>}
        </li>
      ))}
    </ul>
  )
}
