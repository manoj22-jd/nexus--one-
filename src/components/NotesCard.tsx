import { useEffect, useState } from 'react'
import { authHeaders } from '../authToken'

type Note = {
  id: number
  text: string
  created_at: string
}

const API_URL = 'http://127.0.0.1:8000/api/v1/notes'

function formatTime(value: string) {
  const date = new Date(value.replace(' ', 'T') + 'Z')
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function NotesCard() {
  const [notes, setNotes] = useState<Note[]>([])
  const [input, setInput] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  async function problem(response: Response) {
    if (response.status === 401) {
      return 'Your sign-in has expired. Please sign out and sign in again.'
    }
    try {
      const body = await response.json()
      if (typeof body.detail === 'string') return body.detail
    } catch {
      // no readable detail
    }
    return 'The backend returned an error (code ' + response.status + ').'
  }

  useEffect(() => {
    fetch(API_URL, { headers: authHeaders() })
      .then(async (response) => {
        if (response.ok) {
          setNotes(await response.json())
        } else {
          setMessage(await problem(response))
        }
      })
      .catch(() =>
        setMessage('I cannot reach the backend. Check that the backend server is running.')
      )
      .finally(() => setLoading(false))
  }, [])

  async function addNote() {
    const clean = input.trim()
    if (clean === '') return
    setMessage('')
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ text: clean }),
      })
      if (response.ok) {
        const created: Note = await response.json()
        setNotes((old) => [created, ...old])
        setInput('')
      } else {
        setMessage(await problem(response))
      }
    } catch {
      setMessage('I cannot reach the backend. Check that the backend server is running.')
    }
  }

  async function deleteNote(id: number) {
    setMessage('')
    try {
      const response = await fetch(API_URL + '/' + id, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (response.ok) {
        setNotes((old) => old.filter((n) => n.id !== id))
      } else {
        setMessage(await problem(response))
      }
    } catch {
      setMessage('I cannot reach the backend. Check that the backend server is running.')
    }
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

      {message !== '' && (
        <p className="mt-3 text-sm text-red-300">{message}</p>
      )}

      {loading && (
        <p className="mt-4 text-sm text-purple-200/60">Loading your notes...</p>
      )}

      {!loading && notes.length === 0 && message === '' && (
        <p className="mt-4 text-sm text-purple-200/60">
          No notes yet. Write one above.
        </p>
      )}

      <ul className="mt-4 space-y-2">
        {notes.map((n) => (
          <li key={n.id} className="rounded-xl bg-white/5 px-3 py-2">
            <p className="whitespace-pre-wrap text-sm text-white">{n.text}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-xs text-purple-200/50">
                {formatTime(n.created_at)}
              </span>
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