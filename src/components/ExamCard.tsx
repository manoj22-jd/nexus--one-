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
      // ignore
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
    <section className="nx-panel">
      <div className="nx-panel-glow" />

      <h3 className="nx-label relative mb-4">Exam Countdown</h3>

      <ul className="relative space-y-2">
        {exams.map((e) => {
          const left = daysLeft(e.date)
          let label = left + 'd left'
          if (left === 1) label = '1d left'
          if (left === 0) label = 'Today'
          if (left < 0) label = 'Passed'

          return (
            <li
              key={e.id}
              className="flex items-center gap-3 border border-white/5 bg-white/[0.02] px-3 py-2"
            >
              <div className="flex-1">
                <p className="text-xs font-semibold text-white">{e.subject}</p>
                <p className="text-[10px] text-teal-200/50">{e.date}</p>
              </div>
              <span
                className={
                  'border px-2 py-0.5 text-[10px] font-bold ' +
                  (left < 0
                    ? 'border-white/10 text-teal-200/40'
                    : left <= 7
                      ? 'border-rose-400/50 bg-rose-500/15 text-rose-300'
                      : 'border-[#ffb703]/40 bg-[#ffb703]/10 text-[#ffb703]')
                }
              >
                {label}
              </span>
              <button
                onClick={() => deleteExam(e.id)}
                className="text-[10px] uppercase tracking-wider text-rose-300/60 hover:text-rose-300"
              >
                Del
              </button>
            </li>
          )
        })}
      </ul>

      {exams.length === 0 && (
        <p className="relative text-xs text-teal-200/40">
          No exams yet. Add one below.
        </p>
      )}

      <div className="relative mt-4 flex flex-wrap gap-2">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className="nx-input min-w-0 flex-1"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="nx-input w-auto [color-scheme:dark]"
        />
        <button onClick={addExam} className="nx-btn">
          Add
        </button>
      </div>
    </section>
  )
}

export default ExamCard