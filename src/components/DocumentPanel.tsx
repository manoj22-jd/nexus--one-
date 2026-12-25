import { useEffect, useRef, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

type Doc = {
  id: number
  name: string
  preview: string
}

function authHeaders() {
  const token = sessionStorage.getItem('nexus-one-token')
  return token ? { Authorization: 'Bearer ' + token } : {}
}

function DocumentPanel() {
  const [docs, setDocs] = useState<Doc[]>([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [asking, setAsking] = useState(false)

  const [examDate, setExamDate] = useState('')
  const [subject, setSubject] = useState('Document')
  const [plan, setPlan] = useState('')
  const [planning, setPlanning] = useState(false)

  const fileRef = useRef<HTMLInputElement | null>(null)

  async function load() {
    try {
      const r = await fetch(`${API_BASE}/api/v1/documents`, { headers: authHeaders() })
      if (r.ok) setDocs(await r.json())
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function upload(file: File | null) {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const r = await fetch(`${API_BASE}/api/v1/documents/upload`, {
        method: 'POST',
        headers: authHeaders(),
        body: form,
      })
      const data = await r.json().catch(() => null)
      if (!r.ok) {
        setError(data?.detail || 'Upload failed')
        return
      }
      await load()
      setSelected(data.id)
    } catch {
      setError('Backend unreachable')
    } finally {
      setUploading(false)
    }
  }

  async function ask() {
    if (selected === null || question.trim() === '' || asking) return
    setError('')
    setAnswer('')
    setAsking(true)
    try {
      const r = await fetch(`${API_BASE}/api/v1/documents/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ doc_id: selected, question: question.trim() }),
      })
      const data = await r.json().catch(() => null)
      if (!r.ok) {
        setError(data?.detail || 'Ask failed')
        return
      }
      setAnswer(data.answer)
    } catch {
      setError('Backend unreachable')
    } finally {
      setAsking(false)
    }
  }

  async function planFromDoc() {
    if (selected === null || examDate === '' || planning) return
    setError('')
    setPlan('')
    setPlanning(true)
    try {
      const r = await fetch(`${API_BASE}/api/v1/documents/study-plan-from-doc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          doc_id: selected,
          exam_date: examDate,
          subject: subject.trim() || 'Document',
        }),
      })
      const data = await r.json().catch(() => null)
      if (!r.ok) {
        setError(data?.detail || 'Plan failed')
        return
      }
      setPlan(data.plan)
    } catch {
      setError('Backend unreachable')
    } finally {
      setPlanning(false)
    }
  }

  return (
    <section className="nx-panel">
      <div className="nx-panel-glow" />
      <h3 className="nx-label relative mb-4">DOCUMENT Q&amp;A + STUDY PLAN</h3>

      <div className="relative flex flex-wrap items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.txt,.md,.csv"
          onChange={(e) => upload(e.target.files?.[0] || null)}
          className="hidden"
        />
        <button onClick={() => fileRef.current?.click()} disabled={uploading} className="nx-btn">
          {uploading ? 'Uploading…' : 'Upload PDF or TXT'}
        </button>
        <span className="text-[11px] text-[#e6dcc5]/50">Max 15 MB · first 50 pages</span>
      </div>

      {error !== '' && (
        <p className="relative mt-3 border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {error}
        </p>
      )}

      <ul className="relative mt-4 space-y-2">
        {docs.map((d) => (
          <li
            key={d.id}
            className={
              'cursor-pointer border px-3 py-2 text-xs transition ' +
              (selected === d.id
                ? 'border-[#d4af37]/60 bg-[#d4af37]/10 text-[#fff3c4]'
                : 'border-white/10 bg-white/[0.02] text-[#e6dcc5]/80 hover:border-[#d4af37]/30')
            }
            onClick={() => setSelected(d.id)}
          >
            <p className="font-semibold">{d.name}</p>
            <p className="mt-0.5 line-clamp-1 text-[10px] text-[#e6dcc5]/50">{d.preview}</p>
          </li>
        ))}
      </ul>

      {selected !== null && (
        <div className="relative mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
          {/* Ask document */}
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#d4af37]/70">
              ASK A QUESTION
            </p>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about the selected document..."
              rows={2}
              className="nx-input resize-none"
            />
            <button onClick={ask} disabled={asking} className="nx-btn-solid">
              {asking ? 'Thinking…' : 'Ask document'}
            </button>
            {answer !== '' && (
              <div className="border border-white/10 bg-white/[0.03] p-3 text-xs leading-relaxed text-[#f5efe2]">
                {answer}
              </div>
            )}
          </div>

          {/* Study plan from document */}
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#d4af37]/70">
              STUDY PLAN FROM DOCUMENT
            </p>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="nx-input"
            />
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="nx-input [color-scheme:dark]"
            />
            <button onClick={planFromDoc} disabled={planning} className="nx-btn-solid">
              {planning ? 'Generating…' : 'Generate plan from document'}
            </button>
            {plan !== '' && (
              <pre className="whitespace-pre-wrap border border-white/10 bg-white/[0.03] p-3 font-sans text-xs leading-relaxed text-[#f5efe2]">
                {plan}
              </pre>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default DocumentPanel