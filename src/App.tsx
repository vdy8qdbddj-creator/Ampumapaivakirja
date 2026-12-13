import { useEffect, useMemo, useState } from 'react'
import { SessionForm } from './SessionForm'
import { SessionList } from './SessionList'
import { loadSessions, saveSessions } from './storage'
import type { Session } from './types'

const CURRENT_YEAR = new Date().getFullYear().toString()

function App() {
  const [sessions, setSessions] = useState<Session[]>(loadSessions)

  useEffect(() => saveSessions(sessions), [sessions])

  const sorted = useMemo(
    () => [...sessions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [sessions],
  )

  const totals = useMemo(() => {
    const thisYear = sessions.filter((s) => s.date.startsWith(CURRENT_YEAR))
    return {
      sessions: thisYear.length,
      rounds: thisYear.reduce((sum, s) => sum + s.roundsFired, 0),
    }
  }, [sessions])

  return (
    <main>
      <header>
        <h1>Ampumapäiväkirja</h1>
        <div className="totals">
          <div>
            <span className="total-value">{totals.sessions}</span>
            <span className="total-label">kertaa tänä vuonna</span>
          </div>
          <div>
            <span className="total-value">{totals.rounds}</span>
            <span className="total-label">patruunaa tänä vuonna</span>
          </div>
        </div>
      </header>

      <SessionForm previous={sorted[0]} onSave={(s) => setSessions((prev) => [...prev, s])} />

      <h2 className="section-title">Harjoituskerrat</h2>
      <SessionList sessions={sorted} onDelete={(id) => setSessions((prev) => prev.filter((s) => s.id !== id))} />
    </main>
  )
}

export default App
