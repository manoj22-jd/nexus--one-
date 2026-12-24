import { useEffect, useState } from 'react'

type Note = {
  id: number
  text: string
  created_at?: string
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const API_URL = `${API_BASE}/api/v1/notes`

function NotesCard() {
  const [notes, setNotes] = useState<Note[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)

  function authHeaders() {
    const token = sessionStorage.getItem('nexus-one-token')
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    }
  }

  async function loadNotes() {
    setLoading(true)
    try {
      const res = await fetch(API_URL, { headers: authHeaders() })
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      setNotes(Array.isArray(data) ? data : [])
    } catch {
      setNotes([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotes()
  }, [])

  async function addNote() {
    const clean = input.trim()
    if (clean === '') return
    setInput('')
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ text: clean }),
      })
      if (res.ok) {
        const created = await res.json()
        setNotes((old) => [created, ...old])
      }
    } catch {
      // ignore
    }
  }

  async function deleteNote(id: number) {
    setNotes((old) => old.filter((n) => n.id !== id))
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
    } catch {
      // ignore
    }
  }

  return (
    <section className="nx-panel">
      <div className="nx-panel-glow" />

      <h3 className="nx-label relative mb-4">Quick Notes</h3>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Write a note..."
        rows={3}
        className="nx-input relative resize-none"
      />
      <button onClick={addNote} className="nx-btn relative mt-2">
        Save note
      </button>

      {loading && (
        <p className="relative mt-4 text-xs text-teal-200/50">Loading notes...</p>
      )}

      {!loading && notes.length === 0 && (
        <p className="relative mt-4 text-xs text-teal-200/40">
          No notes yet. Write one above.
        </p>
      )}

      <ul className="relative mt-4 space-y-2">
        {notes.map((n) => (
          <li
            key={n.id}
            className="border border-white/5 bg-white/[0.02] px-3 py-2"
          >
            <p className="whitespace-pre-wrap text-xs text-teal-50">{n.text}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-[10px] text-teal-200/40">
                {n.created_at ? n.created_at.slice(0, 16) : ''}
              </span>
              <button
                onClick={() => deleteNote(n.id)}
                className="text-[10px] uppercase tracking-wider text-rose-300/60 hover:text-rose-300"
              >
                Del
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default NotesCard