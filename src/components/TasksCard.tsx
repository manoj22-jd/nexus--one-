import { useEffect, useState } from 'react'

type Task = {
  id: number
  text: string
  done: boolean
}

const STORAGE_KEY = 'nexus-one-tasks'

const sampleTasks: Task[] = [
  { id: 1, text: 'Finish mini project report', done: false },
  { id: 2, text: 'Revise Computer Networks notes', done: false },
  { id: 3, text: 'Practice 10 quiz questions', done: true },
]

function loadTasks(): Task[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === null) return sampleTasks
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : sampleTasks
  } catch {
    return sampleTasks
  }
}

function TasksCard() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)
  const [input, setInput] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch {
      // storage unavailable: tasks still work, they just won't be saved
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
    <section className="rounded-2xl border border-purple-400/20 bg-white/5 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-purple-100">
          ✅ Tasks &amp; Reminders
        </h3>
        <span className="text-xs text-purple-200/60">
          {doneCount} of {tasks.length} done
        </span>
      </div>

      <ul className="space-y-2">
        {tasks.map((t) => (
          <li
            key={t.id}
            className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2"
          >
            <input
              type="checkbox"
              checked={t.done}
              onChange={() => toggleTask(t.id)}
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

      {tasks.length === 0 && (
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