import { useState } from 'react'

const API_URL = 'http://127.0.0.1:8000/api/v1/ai/chat'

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
        'Act as a friendly mentor-matching assistant for a student.',
        role.trim() !== '' ? 'Looking for: ' + role.trim() : '',
        skills.trim() !== '' ? 'Needs help with: ' + skills.trim() : '',
        context.trim() !== '' ? 'Context: ' + context.trim() : '',
        'Suggest 4 to 6 practical ways to find the right person, including:',
        '- where to look (communities, platforms, campus groups)',
        '- what to ask first',
        '- how to verify the person is a good fit',
        '- one short example of an opening message',
        'Use plain text only. Keep it practical and short.',
      ]
        .filter((line) => line !== '')
        .join('\n')

      const token = sessionStorage.getItem('nexus-one-token')

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: JSON.stringify({ message: prompt }),
      })

      const data = await response.json().catch(() => null)
      if (!response.ok) {
        const detail =
          data && typeof data.detail === 'string'
            ? data.detail
            : 'Request failed (' + response.status + ')'
        setError(detail)
        return
      }

      setResult(data.reply)
    } catch {
      setError('Could not reach the backend. Is it running on port 8000?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-cyan-300/70">
            MODULE 7 OF 7
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            HUMAN CONNECT
          </h2>
          <p className="mt-1 text-sm text-purple-200/70">
            Find mentors, experts and project teammates with AI guidance.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← Back to Home
        </button>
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
            placeholder="Skills or expertise (e.g. Python, DBMS, machine learning)"
            className="nx-input"
          />

          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Tell us more about your goal or project..."
            rows={3}
            className="nx-input resize-none"
          />

          <button
            onClick={findConnections}
            disabled={loading}
            className="nx-btn"
          >
            {loading ? 'Thinking...' : 'Get AI match suggestions'}
          </button>

          {error !== '' && (
            <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {error}
            </p>
          )}

          {loading && (
            <div className="space-y-2 pt-2">
              <div className="h-3 w-3/4 animate-pulse rounded bg-white/10" />
              <div className="h-3 w-full animate-pulse rounded bg-white/10" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-white/10" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-white/10" />
            </div>
          )}

          {result !== '' && !loading && (
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="mb-2 text-xs tracking-widest text-cyan-300/70">
                AI GUIDANCE
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-purple-50">
                {result}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="nx-panel">
        <h3 className="nx-label mb-3">How this module works</h3>
        <ul className="space-y-2 text-sm text-purple-100/80">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-violet-400">▸</span>
            <span>
              AI suggests where to find the right person and how to approach them.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-violet-400">▸</span>
            <span>
              You stay in control: all outreach is done by you, not automated.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-violet-400">▸</span>
            <span>
              A community directory with real user profiles is planned for a
              future version.
            </span>
          </li>
        </ul>
      </div>
    </section>
  )
}

export default HumanConnectPage