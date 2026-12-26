import { useEffect, useState } from 'react'
import { jsonAuthHeaders, authHeaders } from '../utils/api'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

type DnaProfile = {
  skills: string
  interests: string
  strengths: string
  goals: string
}

type DnaEnginePageProps = { onBack: () => void }

function DnaEnginePage({ onBack }: DnaEnginePageProps) {
  const [profile, setProfile] = useState<DnaProfile>({
    skills: '',
    interests: '',
    strengths: '',
    goals: '',
  })
  const [saved, setSaved] = useState('')
  const [analysis, setAnalysis] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/dna`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setProfile({
            skills: d.skills || '',
            interests: d.interests || '',
            strengths: d.strengths || '',
            goals: d.goals || '',
          })
        }
      })
      .catch(() => {})
  }, [])

  async function save() {
    setSaved('')
    const r = await fetch(`${API_BASE}/api/v1/dna`, {
      method: 'POST',
      headers: jsonAuthHeaders(),
      body: JSON.stringify(profile),
    })
    if (r.ok) setSaved('Saved. Your DNA profile is updated.')
  }

  async function analyze() {
    setLoading(true)
    setAnalysis('')
    try {
      const r = await fetch(`${API_BASE}/api/v1/dna/analyze`, {
        method: 'POST',
        headers: jsonAuthHeaders(),
        body: JSON.stringify({}),
      })
      const data = await r.json()
      if (r.ok) setAnalysis(data.analysis || '')
    } finally {
      setLoading(false)
    }
  }

  const field = 'nx-input'

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#9D8CFF]/70">NEW MODULE</p>
          <h2 className="nx-gradient-text font-display mt-1 text-3xl font-black">DNA ENGINE</h2>
          <p className="mt-1 text-sm text-white/60">Your learning DNA — skills, strengths, and a personalized AI analysis.</p>
        </div>
        <button onClick={onBack} className="nx-btn">← BACK TO HOME</button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">YOUR PROFILE</h3>
        <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2">
          <textarea
            value={profile.skills}
            onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
            placeholder="Skills (e.g. Python, DBMS, public speaking)"
            rows={3}
            className={field}
          />
          <textarea
            value={profile.interests}
            onChange={(e) => setProfile({ ...profile, interests: e.target.value })}
            placeholder="Interests (e.g. AI, cybersecurity, robotics)"
            rows={3}
            className={field}
          />
          <textarea
            value={profile.strengths}
            onChange={(e) => setProfile({ ...profile, strengths: e.target.value })}
            placeholder="Strengths (e.g. problem-solving, teamwork)"
            rows={3}
            className={field}
          />
          <textarea
            value={profile.goals}
            onChange={(e) => setProfile({ ...profile, goals: e.target.value })}
            placeholder="Goals (e.g. crack placement, build an AI project)"
            rows={3}
            className={field}
          />
        </div>
        <div className="relative mt-4 flex gap-2">
          <button onClick={save} className="nx-btn-solid">Save profile</button>
          <button onClick={analyze} disabled={loading} className="nx-btn">
            {loading ? 'Analyzing...' : 'AI analysis'}
          </button>
        </div>
        {saved !== '' && (
          <p className="relative mt-3 border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            {saved}
          </p>
        )}
        {analysis !== '' && (
          <div className="relative mt-4 border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-2 text-xs tracking-widest text-[#9D8CFF]/70">AI ANALYSIS</p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/80">
              {analysis}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export default DnaEnginePage