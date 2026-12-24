import { useEffect, useState } from 'react'
import { authHeaders } from '../authToken'

type Task = {
  id: number
  text: string
  done: boolean
}

const API_URL = 'http://127.0.0.1:8000/api/v1/tasks'

function TasksCard() {
  const [tasks, setTasks] = useState<Task[]>([])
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
          setTasks(await response.json())
        } else {
          setMessage(await problem(response))
        }
      })
      .catch(() =>
        setMessage('I cannot reach the backend. Check that the backend server is running.')
      )
      .finally(() => setLoading(false))
  }, [])

  async function addTask() {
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
        const created: Task = await response.json()
        setTasks((old) => [...old, created])
        setInput('')
      } else {
        setMessage(await problem(response))
      }
    } catch {
      setMessage('I cannot reach the backend. Check that the backend server is running.')
    }
  }

  async function toggleTask(task: Task) {
    setMessage('')
    try {
      const response = await fetch(API_URL + '/' + task.id, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ done: !task.done }),
      })
      if (response.ok) {
        const updated: Task = await response.json()
        setTasks((old) => old.map((t) => (t.id === updated.id ? updated : t)))
      } else {
        setMessage(await problem(response))
      }
    } catch {
      setMessage('I cannot reach the backend. Check that the backend server is running.')
    }
  }

  async function deleteTask(id: number) {
    setMessage('')
    try {
      const response = await fetch(API_URL + '/' + id, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (response.ok) {
        setTasks((old) => old.filter((t) => t.id !== id))
      } else {
        setMessage(await problem(response))
      }
    } catch {
      setMessage('I cannot reach the backend. Check that the backend server is running.')
    }
  }

  const doneCount = tasks.filter((t) => t.done).length

  return (
    <section className="rounded-2xl border border-purple-400/20 bg-white/5 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-purple-100">
          ✅ Tasks &amp; Reminders
        </h3>
        <span className="text-xs text-purple-200/60">
          {doneCount} of {tasks.length} done
        </span>
      </div>

      {message !== '' && (
        <p className="mb-3 text-sm text-red-300">{message}</p>
      )}

      {loading && (
        <p className="text-sm text-purple-200/60">Loading your tasks...</p>
      )}

      <ul className="space-y-2">
        {tasks.map((t) => (
          <li
            key={t.id}
            className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2"
          >
            <input
              type="checkbox"
              checked={t.done}
              onChange={() => toggleTask(t)}
              className="h-4 w-4 accent-purple-500"
            />
            <span
              className={
                'flex-1 text-sm ' +
                (t.done ? 'text-purple-200/40 line-through' : 'text-white')
              }
            >
              {t.text}
            </span>
            <button
              onClick={() => deleteTask(t.id)}
              className="text-xs text-red-300/70 hover:text-red-300"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {!loading && tasks.length === 0 && message === '' && (
        <p className="text-sm text-purple-200/60">No tasks yet. Add one below.</p>
      )}

      <div className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') addTask()
          }}
          placeholder="Add a new task..."
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60"
        />
        <button
          onClick={addTask}
          className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500"
        >
          Add
        </button>
      </div>
    </section>
  )
}

export default TasksCard