import { useEffect, useState } from 'react'

type Exam = {
  id: number
  subject: string
  date: string
}

const STORAGE_KEY = 'nexus-one-exams'

function loadExams(): Exam[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === null) return []
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function daysLeft(date: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const exam = new Date(date + 'T00:00:00')
  return Math.round((exam.getTime() - today.getTime()) / 86400000)
}

function ExamCard() {
  const [exams, setExams] = useState<Exam[]>(loadExams)
  const [subject, setSubject] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(exams))
    } catch {
      // storage unavailable: exams still work, they just won't be saved
    }
  }, [exams])

  function addExam() {
    const clean = subject.trim()
    if (clean === '' || date === '') return
    setExams((old) =>
      [...old, { id: Date.now(), subject: clean, date }].sort((a, b) =>
        a.date.localeCompare(b.date)
      )
    )
    setSubject('')
    setDate('')
  }

  function deleteExam(id: number) {
    setExams((old) => old.filter((e) => e.id !== id))
  }

  return (
    <section className="rounded-2xl border border-purple-400/20 bg-white/5 p-5 backdrop-blur-xl">
      <h3 className="mb-4 text-lg font-semibold text-purple-100">
        🎓 Exam Countdown
      </h3>

      <ul className="space-y-2">
        {exams.map((e) => {
          const left = daysLeft(e.date)
          let label = left + ' days left'
          if (left === 1) label = '1 day left'
          if (left === 0) label = 'Today!'
          if (left < 0) label = 'Exam passed'

          return (
            <li
              key={e.id}
              className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{e.subject}</p>
                <p className="text-xs text-purple-200/60">{e.date}</p>
              </div>
              <span
                className={
                  'rounded-full px-3 py-1 text-xs font-semibold ' +
                  (left < 0
                    ? 'bg-white/10 text-purple-200/50'
                    : left <= 7
                      ? 'bg-red-500/20 text-red-300'
                      : 'bg-purple-600/30 text-purple-100')
                }
              >
                {label}
              </span>
              <button
                onClick={() => deleteExam(e.id)}
                className="text-xs text-red-300/70 hover:text-red-300"
              >
                Delete
              </button>
            </li>
          )
        })}
      </ul>

      {exams.length === 0 && (
        <p className="text-sm text-purple-200/60">
          No exams added yet. Add one below.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject (e.g. Computer Networks)"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none [color-scheme:dark] focus:border-purple-400/60"
        />
        <button
          onClick={addExam}
          className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500"
        >
          Add
        </button>
      </div>
    </section>
  )
}

export default ExamCard