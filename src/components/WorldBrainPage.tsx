import { useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const API_URL = `${API_BASE}/api/v1/research`

type WorldBrainPageProps = {
  onBack: () => void
}

function WorldBrainPage({ onBack }: WorldBrainPageProps) {
  const [query, setQuery] = useState('')
  const [summary, setSummary] = useState('')
  const [sources, setSources] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function authHeaders() {
    const token = sessionStorage.getItem('nexus-one-token')
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    }
  }

  async function runResearch() {
    const clean = query.trim()
    if (clean === '' || loading) return

    setError('')
    setSummary('')
    setSources([])
    setLoading(true)

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ query: clean }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) {
        setError(data?.detail || 'Research failed (' + response.status + ')')
        return
      }
      setSummary(data.summary)
      setSources(Array.isArray(data.sources) ? data.sources : [])
    } catch {
      setError('Backend unreachable.')
    } finally {
      setLoading(false)
    }
  }

  function openGoogleSearch(term: string) {
    window.open(`https://www.google.com/search?q=${encodeURIComponent(term)}`, '_blank')
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#00f5d4]/70">MODULE 3 OF 7</p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">WORLD BRAIN</h2>
          <p className="mt-1 text-sm text-teal-200/70">
            Research with AI + open web search in one click.
          </p>
        </div>
        <button onClick={onBack} className="nx-btn">← BACK TO HOME</button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">Research a topic</h3>

        <div className="relative flex flex-col gap-3 sm:flex-row">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runResearch()}
            placeholder="e.g. How does TCP congestion control work?"
            className="nx-input min-w-0 flex-1"
          />
          <button onClick={runResearch} disabled={loading} className="nx-btn shrink-0">
            {loading ? 'Researching...' : 'Research'}
          </button>
          <button
            onClick={() => query.trim() !== '' && openGoogleSearch(query)}
            className="border border-[#00f5d4]/40 bg-[#00f5d4]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#00f5d4] hover:bg-[#00f5d4]/20"
          >
            Search Web ↗
          </button>
        </div>

        {error !== '' && (
          <p className="relative mt-3 border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {error}
          </p>
        )}

        {summary !== '' && (
          <div className="relative mt-6 space-y-4">
            <div className="border border-white/10 bg-white/[0.03] p-5">
              <p className="mb-2 text-xs tracking-widest text-[#00f5d4]/70">SUMMARY</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-teal-50">
                {summary}
              </p>
            </div>

            {sources.length > 0 && (
              <div className="border border-white/10 bg-white/[0.03] p-5">
                <p className="mb-3 text-xs tracking-widest text-[#00f5d4]/70">SOURCES</p>
                <ul className="space-y-2">
                  {sources.map((s, i) => (
                    <li key={i} className="flex items-center justify-between text-sm text-teal-100">
                      <span>▸ {s}</span>
                      <button
                        onClick={() => openGoogleSearch(s)}
                        className="text-[10px] uppercase tracking-wider text-[#00f5d4] hover:underline"
                      >
                        Search ↗
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default WorldBrainPage