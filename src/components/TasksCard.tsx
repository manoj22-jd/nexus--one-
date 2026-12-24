import { useEffect, useState } from 'react'

type Task = {
  id: number
  text: string
  done: boolean
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const API_URL = `${API_BASE}/api/v1/tasks`

function TasksCard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)

  function authHeaders() {
    const token = sessionStorage.getItem('nexus-one-token')
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    }
  }

  async function loadTasks() {
    setLoading(true)
    try {
      const res = await fetch(API_URL, { headers: authHeaders() })
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      setTasks(
        Array.isArray(data)
          ? data.map((t: any) => ({
              id: t.id,
              text: t.text,
              done: Boolean(t.done),
            }))
          : []
      )
    } catch {
      setTasks([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  async function addTask() {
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
        setTasks((old) => [
          ...old,
          { id: created.id, text: created.text, done: Boolean(created.done) },
        ])
      }
    } catch {
      // ignore
    }
  }

  async function toggleTask(id: number) {
    const target = tasks.find((t) => t.id === id)
    if (!target) return
    const newDone = !target.done
    setTasks((old) =>
      old.map((t) => (t.id === id ? { ...t, done: newDone } : t))
    )
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ done: newDone }),
      })
    } catch {
      // revert on failure
      setTasks((old) =>
        old.map((t) => (t.id === id ? { ...t, done: target.done } : t))
      )
    }
  }

  async function deleteTask(id: number) {
    setTasks((old) => old.filter((t) => t.id !== id))
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
    } catch {
      // ignore
    }
  }

  const doneCount = tasks.filter((t) => t.done).length

  return (
    <section className="nx-panel">
      <div className="nx-panel-glow" />

      <div className="relative mb-4 flex items-center justify-between">
        <h3 className="nx-label">Tasks &amp; Reminders</h3>
        <span className="border border-[#00f5d4]/30 bg-[#00f5d4]/10 px-2.5 py-0.5 text-[10px] text-[#00f5d4]">
          {doneCount} / {tasks.length}
        </span>
      </div>

      {loading ? (
        <p className="relative text-xs text-teal-200/50">Loading tasks...</p>
      ) : (
        <ul className="relative space-y-2">
          {tasks.map((t) => (
            <li
              key={t.id}
              className="flex items-center gap-3 border border-white/5 bg-white/[0.02] px-3 py-2 transition hover:border-[#00f5d4]/30"
            >
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggleTask(t.id)}
                className="h-4 w-4 accent-[#00f5d4]"
              />
              <span
                className={
                  'flex-1 text-xs ' +
                  (t.done ? 'text-teal-200/30 line-through' : 'text-teal-50')
                }
              >
                {t.text}
              </span>
              <button
                onClick={() => deleteTask(t.id)}
                className="text-[10px] uppercase tracking-wider text-rose-300/60 hover:text-rose-300"
              >
                Del
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && tasks.length === 0 && (
        <p className="relative text-xs text-teal-200/40">
          No tasks yet. Add one below.
        </p>
      )}

      <div className="relative mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') addTask()
          }}
          placeholder="Add a new task..."
          className="nx-input min-w-0 flex-1"
        />
        <button onClick={addTask} className="nx-btn">
          Add
        </button>
      </div>
    </section>
  )
}

export default TasksCard