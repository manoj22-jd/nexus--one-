import { useEffect, useState } from 'react'
import { authHeaders } from '../utils/api'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

type Stats = {
  tasksDone: number
  tasksTotal: number
  upcomingExams: number
  notes: number
}

function StatsCard() {
  const [stats, setStats] = useState<Stats>({
    tasksDone: 0,
    tasksTotal: 0,
    upcomingExams: 0,
    notes: 0,
  })

  async function loadStats() {
    try {
      const [tasksRes, notesRes, examsRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/tasks`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/v1/notes`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/v1/exams`, { headers: authHeaders() }),
      ])
      const tasks = tasksRes.ok ? await tasksRes.json() : []
      const notes = notesRes.ok ? await notesRes.json() : []
      const exams = examsRes.ok ? await examsRes.json() : []

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      setStats({
        tasksDone: Array.isArray(tasks)
          ? tasks.filter((t: any) => t.done).length
          : 0,
        tasksTotal: Array.isArray(tasks) ? tasks.length : 0,
        upcomingExams: Array.isArray(exams)
          ? exams.filter((e: any) => {
              const d = e.exam_date || e.date
              return d && new Date(d + 'T00:00:00').getTime() >= today.getTime()
            }).length
          : 0,
        notes: Array.isArray(notes) ? notes.length : 0,
      })
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadStats()
    const t = setInterval(loadStats, 30_000)
    return () => clearInterval(t)
  }, [])

  const cards = [
    {
      icon: '✅',
      color: 'from-[#8055FF]/30 to-[#8055FF]/5 border-[#8055FF]/30',
      value: `${stats.tasksDone}/${stats.tasksTotal}`,
      label: 'Tasks Done',
    },
    {
      icon: '📌',
      color: 'from-[#20D9FF]/25 to-[#20D9FF]/5 border-[#20D9FF]/30',
      value: String(stats.tasksTotal - stats.tasksDone),
      label: 'Tasks Left',
    },
    {
      icon: '📝',
      color: 'from-rose-500/25 to-rose-500/5 border-rose-400/30',
      value: String(stats.notes),
      label: 'Notes Saved',
    },
    {
      icon: '📅',
      color: 'from-amber-400/25 to-amber-400/5 border-amber-400/30',
      value: String(stats.upcomingExams),
      label: 'Upcoming Exams',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className={
            'rounded-2xl border bg-gradient-to-br p-4 backdrop-blur-xl transition hover:-translate-y-0.5 ' +
            c.color
          }
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-base">
            {c.icon}
          </span>
          <p className="mt-3 font-display text-2xl font-black text-white">
            {c.value}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-white/55">
            {c.label}
          </p>
        </div>
      ))}
    </section>
  )
}

export default StatsCard