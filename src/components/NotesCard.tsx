import { useEffect, useState } from 'react'

type Note = {
  id: number
  text: string
  time: string
}

const STORAGE_KEY = 'nexus-one-notes'

function loadNotes(): Note[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === null) return []
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function NotesCard() {
  const [notes, setNotes] = useState<Note[]>(loadNotes)
  const [input, setInput] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
    } catch {
      // ignore
    }
  }, [notes])

  function addNote() {
    const clean = input.trim()
    if (clean === '') return
    const time = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
    setNotes((old) => [{ id: Date.now(), text: clean, time }, ...old])
    setInput('')
  }

  function deleteNote(id: number) {
    setNotes((old) => old.filter((n) => n.id !== id))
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

      {notes.length === 0 && (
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
              <span className="text-[10px] text-teal-200/40">{n.time}</span>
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