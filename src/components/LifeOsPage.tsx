import { useEffect, useState } from 'react'
import TasksCard from './TasksCard'
import NotesCard from './NotesCard'
import ExamCard from './ExamCard'

type LifeOsPageProps = {
  onBack: () => void
}

type Overview = {
  tasksDone: number
  tasksTotal: number
  notes: number
  upcomingExams: number
}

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

function readOverview(): Overview {
  const tasks = readList('nexus-one-tasks')
  const notes = readList('nexus-one-notes')
  const exams = readList('nexus-one-exams')

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return {
    tasksDone: tasks.filter((t) => t.done === true).length,
    tasksTotal: tasks.length,
    notes: notes.length,
    upcomingExams: exams.filter(
      (e) => new Date(e.date + 'T00:00:00').getTime() >= today.getTime()
    ).length,
  }
}

function LifeOsPage({ onBack }: LifeOsPageProps) {
  const [overview, setOverview] = useState<Overview>(readOverview)

  useEffect(() => {
    const timer = setInterval(() => setOverview(readOverview()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-cyan-300/70">
            MODULE 2 OF 7
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            LIFE OS
          </h2>
          <p className="mt-1 text-sm text-purple-200/70">
            Your personal workspace for tasks, notes, exams and goals.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← Back to Home
        </button>
      </div>

      {/* quick overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="nx-panel">
          <p className="text-xs tracking-widest text-purple-300/60">TASKS</p>
          <p className="mt-2 text-3xl font-black text-white">
            {overview.tasksDone} / {overview.tasksTotal}
          </p>
          <p className="mt-1 text-xs text-purple-200/60">Completed</p>
        </div>

        <div className="nx-panel">
          <p className="text-xs tracking-widest text-purple-300/60">NOTES</p>
          <p className="mt-2 text-3xl font-black text-white">
            {overview.notes}
          </p>
          <p className="mt-1 text-xs text-purple-200/60">Saved</p>
        </div>

        <div className="nx-panel">
          <p className="text-xs tracking-widest text-purple-300/60">EXAMS</p>
          <p className="mt-2 text-3xl font-black text-white">
            {overview.upcomingExams}
          </p>
          <p className="mt-1 text-xs text-purple-200/60">Upcoming</p>
        </div>
      </div>

      {/* main working area */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TasksCard />
        <ExamCard />
      </div>

      <NotesCard />
    </section>
  )
}

export default LifeOsPage