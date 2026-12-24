import { useEffect, useState } from 'react'
import { authHeaders } from '../authToken'

type Stats = {
  tasksDone: number
  tasksTotal: number
  upcomingExams: number
  notes: number
}

const BASE = 'http://127.0.0.1:8000/api/v1'

function readList(key: string): any[] {
  try {
    const saved = localStorage.getItem(key)
    if (saved === null) return []
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function countUpcomingExams() {
  const exams = readList('nexus-one-exams')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return exams.filter(
    (e) => new Date(e.date + 'T00:00:00').getTime() >= today.getTime()
  ).length
}

async function getList(path: string): Promise<any[] | null> {
  try {
    const response = await fetch(BASE + path, { headers: authHeaders() })
    if (!response.ok) return null
    const data = await response.json()
    return Array.isArray(data) ? data : null
  } catch {
    return null
  }
}

function StatsCard() {
  const [stats, setStats] = useState<Stats>({
    tasksDone: 0,
    tasksTotal: 0,
    upcomingExams: countUpcomingExams(),
    notes: 0,
  })

  useEffect(() => {
    let active = true

    async function refresh() {
      const tasks = await getList('/tasks')
      const notes = await getList('/notes')
      if (!active) return

      setStats((old) => ({
        tasksDone: tasks ? tasks.filter((t) => t.done).length : old.tasksDone,
        tasksTotal: tasks ? tasks.length : old.tasksTotal,
        upcomingExams: countUpcomingExams(),
        notes: notes ? notes.length : old.notes,
      }))
    }

    refresh()
    const timer = setInterval(refresh, 3000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  const boxes = [
    { icon: '✅', value: stats.tasksDone + ' / ' + stats.tasksTotal, label: 'Tasks done' },
    { icon: '🎓', value: String(stats.upcomingExams), label: 'Upcoming exams' },
    { icon: '📝', value: String(stats.notes), label: 'Notes saved' },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {boxes.map((b) => (
        <div
          key={b.label}
          className="rounded-2xl border border-purple-400/20 bg-white/5 p-4 backdrop-blur-xl"
        >
          <p className="text-2xl">{b.icon}</p>
          <p className="mt-2 text-2xl font-bold text-purple-100">{b.value}</p>
          <p className="text-xs text-purple-200/60">{b.label}</p>
        </div>
      ))}
    </section>
  )
}

export default StatsCard