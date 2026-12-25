import { useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const API_URL = `${API_BASE}/api/v1/ai/chat`

type HumanConnectPageProps = {
  onBack: () => void
}

function HumanConnectPage({ onBack }: HumanConnectPageProps) {
  const [role, setRole] = useState('')
  const [skills, setSkills] = useState('')
  const [context, setContext] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function authHeaders() {
    const token = sessionStorage.getItem('nexus-one-token')
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    }
  }

  async function findConnections() {
    setError('')
    setResult('')
    if (role.trim() === '' && skills.trim() === '') {
      setError('Please tell us what kind of person you are looking for.')
      return
    }
    setLoading(true)
    try {
      const prompt = [
        'Act as a mentor-matching assistant for a student.',
        role.trim() !== '' ? 'Looking for: ' + role.trim() : '',
        skills.trim() !== '' ? 'Needs help with: ' + skills.trim() : '',
        context.trim() !== '' ? 'Context: ' + context.trim() : '',
        'Suggest 4 to 6 practical ways to find the right person, including where to look, what to ask first, how to verify fit, and one short opening message. Plain text only.',
      ]
        .filter(Boolean)
        .join('\n')

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ message: prompt }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) {
        setError(data?.detail || 'Request failed (' + response.status + ')')
        return
      }
      setResult(data.reply)
    } catch {
      setError('Backend unreachable.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#00f5d4]/70">MODULE 7 OF 7</p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">HUMAN CONNECT</h2>
          <p className="mt-1 text-sm text-teal-200/70">
            Find mentors, experts and teammates with AI guidance.
          </p>
        </div>
        <button onClick={onBack} className="nx-btn">← BACK TO HOME</button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">Who are you looking for?</h3>

        <div className="relative space-y-3">
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g. mentor, study partner, project teammate)"
            className="nx-input"
          />
          <input
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="Skills or expertise (e.g. Python, DBMS, AI)"
            className="nx-input"
          />
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Tell us more about your goal or project..."
            rows={3}
            className="nx-input resize-none"
          />
          <button onClick={findConnections} disabled={loading} className="nx-btn">
            {loading ? 'Thinking...' : 'Get AI match suggestions'}
          </button>

          {error !== '' && (
            <p className="border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {error}
            </p>
          )}

          {result !== '' && !loading && (
            <div className="mt-4 border border-white/10 bg-white/[0.03] p-5">
              <p className="mb-2 text-xs tracking-widest text-[#00f5d4]/70">AI GUIDANCE</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-teal-50">
                {result}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default HumanConnectPage