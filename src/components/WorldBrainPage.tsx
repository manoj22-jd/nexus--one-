import { useState } from 'react'

const API_URL = 'http://127.0.0.1:8000/api/v1/research'

type WorldBrainPageProps = {
  onBack: () => void
}

function WorldBrainPage({ onBack }: WorldBrainPageProps) {
  const [query, setQuery] = useState('')
  const [summary, setSummary] = useState('')
  const [sources, setSources] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function runResearch() {
    const clean = query.trim()
    if (clean === '' || loading) return

    setError('')
    setSummary('')
    setSources([])
    setLoading(true)

    try {
      const token = sessionStorage.getItem('nexus-one-token')

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: JSON.stringify({ query: clean }),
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

      setSummary(data.summary)
      setSources(Array.isArray(data.sources) ? data.sources : [])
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
            MODULE 3 OF 7
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            WORLD BRAIN
          </h2>
          <p className="mt-1 text-sm text-purple-200/70">
            Research with AI. Get a clear summary and credible sources.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← Back to Home
        </button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />

        <h3 className="nx-label relative mb-4">Research a topic</h3>

        <div className="relative flex flex-col gap-3 sm:flex-row">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runResearch()
            }}
            placeholder="e.g. How does TCP congestion control work?"
            className="nx-input min-w-0 flex-1"
          />
          <button
            onClick={runResearch}
            disabled={loading}
            className="nx-btn shrink-0"
          >
            {loading ? 'Researching...' : 'Research'}
          </button>
        </div>

        {error !== '' && (
          <p className="relative mt-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {error}
          </p>
        )}

        {loading && (
          <div className="relative mt-4 space-y-2">
            <div className="h-3 w-3/4 animate-pulse rounded bg-white/10" />
            <div className="h-3 w-full animate-pulse rounded bg-white/10" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-white/10" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-white/10" />
          </div>
        )}

        {summary !== '' && (
          <div className="relative mt-6 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="mb-2 text-xs tracking-widest text-cyan-300/70">
                SUMMARY
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-purple-50">
                {summary}
              </p>
            </div>

            {sources.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="mb-3 text-xs tracking-widest text-cyan-300/70">
                  SOURCES
                </p>
                <ul className="space-y-2">
                  {sources.map((s, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-purple-100"
                    >
                      <span className="mt-0.5 text-violet-400">▸</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="nx-panel">
        <h3 className="nx-label mb-3">Try one of these</h3>
        <div className="flex flex-wrap gap-2">
          {[
            'How does TCP congestion control work?',
            'Explain the OSI model in simple terms',
            'What is the difference between SQL and NoSQL?',
            'How do neural networks learn?',
          ].map((q) => (
            <button
              key={q}
              onClick={() => setQuery(q)}
              disabled={loading}
              className="rounded-full border border-violet-400/30 bg-white/5 px-3 py-1.5 text-xs text-violet-100 transition hover:bg-violet-600/40 disabled:opacity-40"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WorldBrainPage