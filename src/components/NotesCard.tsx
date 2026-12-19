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
      // storage unavailable: notes still work, they just won't be saved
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
    <section className="rounded-2xl border border-purple-400/20 bg-white/5 p-5 backdrop-blur-xl">
      <h3 className="mb-4 text-lg font-semibold text-purple-100">
        📝 Quick Notes
      </h3>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Write a note..."
        rows={3}
        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60"
      />
      <button
        onClick={addNote}
        className="mt-2 rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500"
      >
        Save note
      </button>

      {notes.length === 0 && (
        <p className="mt-4 text-sm text-purple-200/60">
          No notes yet. Write one above.
        </p>
      )}

      <ul className="mt-4 space-y-2">
        {notes.map((n) => (
          <li key={n.id} className="rounded-xl bg-white/5 px-3 py-2">
            <p className="whitespace-pre-wrap text-sm text-white">{n.text}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-xs text-purple-200/50">{n.time}</span>
              <button
                onClick={() => deleteNote(n.id)}
                className="text-xs text-red-300/70 hover:text-red-300"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default NotesCard