export type SessionType = 'harjoitus' | 'kilpailu' | 'kuivaharjoittelu'

export interface Session {
  id: string
  date: string
  type: SessionType
  location: string
  firearm: string
  caliber: string
  roundsFired: number
  notes: string
  createdAt: string
}

export const SESSION_TYPE_LABELS: Record<SessionType, string> = {
  harjoitus: 'Harjoitus',
  kilpailu: 'Kilpailu',
  kuivaharjoittelu: 'Kuivaharjoittelu',
}
