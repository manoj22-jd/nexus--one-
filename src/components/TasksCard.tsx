import { useEffect, useState } from 'react'

type Task = {
  id: number
  text: string
  done: boolean
}

const STORAGE_KEY = 'nexus-one-tasks'

function loadTasks(): Task[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === null) return []
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function TasksCard() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)
  const [input, setInput] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch {
      // ignore
    }
  }, [tasks])

  function addTask() {
    const clean = input.trim()
    if (clean === '') return
    setTasks((old) => [...old, { id: Date.now(), text: clean, done: false }])
    setInput('')
  }

  function toggleTask(id: number) {
    setTasks((old) =>
      old.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  function deleteTask(id: number) {
    setTasks((old) => old.filter((t) => t.id !== id))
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

      {tasks.length === 0 && (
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