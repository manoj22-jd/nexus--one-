import { useEffect, useState } from 'react'
import TasksCard from './TasksCard'
import NotesCard from './NotesCard'
import ExamCard from './ExamCard'
import { authHeaders } from '../utils/api'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

type LifeOsPageProps = {
  onBack: () => void
}

type Overview = {
  tasksDone: number
  tasksTotal: number
  notes: number
  upcomingExams: number
}

function LifeOsPage({ onBack }: LifeOsPageProps) {
  const [overview, setOverview] = useState<Overview>({
    tasksDone: 0,
    tasksTotal: 0,
    notes: 0,
    upcomingExams: 0,
  })

  async function load() {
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

      setOverview({
        tasksDone: Array.isArray(tasks)
          ? tasks.filter((t: any) => t.done).length
          : 0,
        tasksTotal: Array.isArray(tasks) ? tasks.length : 0,
        notes: Array.isArray(notes) ? notes.length : 0,
        upcomingExams: Array.isArray(exams)
          ? exams.filter((e: any) => {
              const d = e.exam_date || e.date
              return d && new Date(d + 'T00:00:00').getTime() >= today.getTime()
            }).length
          : 0,
      })
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    load()
    const timer = setInterval(load, 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#00f5d4]/70">
            MODULE 2 OF 7
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            LIFE OS
          </h2>
          <p className="mt-1 text-sm text-teal-200/70">
            Your personal workspace for tasks, notes, exams and goals.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← BACK TO HOME
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="nx-panel">
          <p className="text-[10px] tracking-widest text-[#00f5d4]/70">TASKS</p>
          <p className="mt-2 text-3xl font-black text-white">
            {overview.tasksDone} / {overview.tasksTotal}
          </p>
          <p className="mt-1 text-[10px] tracking-wider text-teal-200/50">
            COMPLETED
          </p>
        </div>
        <div className="nx-panel">
          <p className="text-[10px] tracking-widest text-[#00f5d4]/70">NOTES</p>
          <p className="mt-2 text-3xl font-black text-white">
            {overview.notes}
          </p>
          <p className="mt-1 text-[10px] tracking-wider text-teal-200/50">
            SAVED
          </p>
        </div>
        <div className="nx-panel">
          <p className="text-[10px] tracking-widest text-[#00f5d4]/70">EXAMS</p>
          <p className="mt-2 text-3xl font-black text-white">
            {overview.upcomingExams}
          </p>
          <p className="mt-1 text-[10px] tracking-wider text-teal-200/50">
            UPCOMING
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TasksCard />
        <ExamCard />
      </div>

      <NotesCard />
    </section>
  )
}

export default LifeOsPage