import { useEffect, useState } from 'react'
import SecurityCard from './SecurityCard'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

type AuditRow = {
  event: string
  detail: string
  ip: string
  time: string
}

type SecurityPageProps = {
  onBack: () => void
}

function SecurityPage({ onBack }: SecurityPageProps) {
  const [rows, setRows] = useState<AuditRow[]>([])

  useEffect(() => {
    const token = sessionStorage.getItem('nexus-one-token')
    if (!token) return
    fetch(`${API_BASE}/api/v1/security/audit`, {
      headers: { Authorization: 'Bearer ' + token },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch(() => {})
  }, [])

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#d4af37]/70">SYSTEM // AUDIT</p>
          <h2 className="nx-gradient-text font-display mt-1 text-3xl font-black">SECURITY</h2>
          <p className="mt-1 text-sm text-[#e6dcc5]/70">
            Live security checks and recent activity.
          </p>
        </div>
        <button onClick={onBack} className="nx-btn">← BACK TO HOME</button>
      </div>

      <SecurityCard />

      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">RECENT ACTIVITY</h3>
        {rows.length === 0 && (
          <p className="relative text-xs text-[#e6dcc5]/50">No activity yet.</p>
        )}
        <ul className="relative space-y-2">
          {rows.map((r, i) => (
            <li
              key={i}
              className="flex items-center justify-between border border-white/5 bg-white/[0.02] px-3 py-2 text-xs"
            >
              <div>
                <p className="font-semibold text-[#f5e6c8] uppercase tracking-wider">
                  {r.event}
                </p>
                <p className="text-[10px] text-[#e6dcc5]/55">{r.detail}</p>
              </div>
              <span className="text-[10px] text-[#d4af37]/70">{r.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default SecurityPage