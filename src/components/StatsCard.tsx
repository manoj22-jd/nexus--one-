import { useEffect, useState } from 'react'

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

  function authHeaders() {
    const token = sessionStorage.getItem('nexus-one-token')
    return token ? { Authorization: 'Bearer ' + token } : {}
  }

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
    const timer = setInterval(loadStats, 3000)
    return () => clearInterval(timer)
  }, [])

  const boxes = [
    {
      icon: '✅',
      value: stats.tasksDone + ' / ' + stats.tasksTotal,
      label: 'Tasks done',
    },
    {
      icon: '🎓',
      value: String(stats.upcomingExams),
      label: 'Upcoming exams',
    },
    {
      icon: '📝',
      value: String(stats.notes),
      label: 'Notes saved',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {boxes.map((b) => (
        <div key={b.label} className="nx-panel">
          <p className="text-2xl">{b.icon}</p>
          <p className="mt-2 text-2xl font-black text-white">{b.value}</p>
          <p className="text-[10px] uppercase tracking-wider text-teal-200/50">
            {b.label}
          </p>
        </div>
      ))}
    </section>
  )
}

export default StatsCard