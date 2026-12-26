import { useState } from 'react'
import { jsonAuthHeaders, authHeaders } from '../utils/api'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

type HumanConnectPageProps = { onBack: () => void }

type Match = {
  name: string
  role: string
  skills: string
  looking_for: string
  score: number
}

function HumanConnectPage({ onBack }: HumanConnectPageProps) {
  const [role, setRole] = useState('student')
  const [skills, setSkills] = useState('')
  const [lookingFor, setLookingFor] = useState('')
  const [matches, setMatches] = useState<Match[]>([])
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState('')
  const [loading, setLoading] = useState(false)

  async function saveProfile() {
    setSaved('')
    const r = await fetch(`${API_BASE}/api/v1/connect/profile`, {
      method: 'POST',
      headers: jsonAuthHeaders(),
      body: JSON.stringify({ role, skills, looking_for: lookingFor }),
    })
    if (r.ok) setSaved('Profile saved. Now click "Find matches".')
  }

  async function findMatches() {
    setLoading(true)
    setNote('')
    try {
      const r = await fetch(`${API_BASE}/api/v1/connect/matches`, {
        headers: authHeaders(),
      })
      const data = await r.json()
      if (r.ok) {
        setMatches(Array.isArray(data.matches) ? data.matches : [])
        setNote(data.note || '')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#9D8CFF]/70">MODULE 7 OF 7</p>
          <h2 className="nx-gradient-text font-display mt-1 text-3xl font-black">HUMAN CONNECT</h2>
          <p className="mt-1 text-sm text-white/60">Real mentor / teammate matching by shared skills and goals.</p>
        </div>
        <button onClick={onBack} className="nx-btn">← BACK TO HOME</button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">YOUR PROFILE</h3>

        <div className="relative space-y-3">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="nx-input [color-scheme:dark]"
          >
            <option value="student">I am a student (looking for a mentor)</option>
            <option value="mentor">I am a mentor (can help students)</option>
          </select>
          <input
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="Your skills (e.g. Python, DBMS, machine learning)"
            className="nx-input"
          />
          <textarea
            value={lookingFor}
            onChange={(e) => setLookingFor(e.target.value)}
            placeholder="What you are looking for (e.g. mentor for AI project, teammate for hackathon)"
            rows={3}
            className="nx-input resize-none"
          />
          <div className="flex gap-2">
            <button onClick={saveProfile} className="nx-btn-solid">Save profile</button>
            <button onClick={findMatches} disabled={loading} className="nx-btn">
              {loading ? 'Searching...' : 'Find matches'}
            </button>
          </div>
          {saved !== '' && (
            <p className="border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
              {saved}
            </p>
          )}
          {note !== '' && (
            <p className="border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
              {note}
            </p>
          )}
        </div>
      </div>

      {matches.length > 0 && (
        <div className="nx-panel">
          <h3 className="nx-label mb-4">MATCHES</h3>
          <ul className="space-y-3">
            {matches.map((m, i) => (
              <li key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-white">{m.name}</p>
                  <span className="rounded-full border border-[#8055FF]/40 bg-[#8055FF]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#C4B5FD]">
                    {m.score} shared keywords
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9D8CFF]/70 uppercase tracking-wider">
                  {m.role}
                </p>
                <p className="mt-2 text-xs text-white/70">
                  <span className="font-semibold">Skills:</span> {m.skills || '—'}
                </p>
                <p className="mt-1 text-xs text-white/70">
                  <span className="font-semibold">Looking for:</span> {m.looking_for || '—'}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default HumanConnectPage