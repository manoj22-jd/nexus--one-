import { useEffect, useState } from 'react'

type Exam = {
  id: number
  subject: string
  exam_date: string
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const API_URL = `${API_BASE}/api/v1/exams`

function daysLeft(dateStr: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const exam = new Date(dateStr + 'T00:00:00')
  return Math.round((exam.getTime() - today.getTime()) / 86400000)
}

function ExamCard() {
  const [exams, setExams] = useState<Exam[]>([])
  const [subject, setSubject] = useState('')
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(true)

  function authHeaders() {
    const token = sessionStorage.getItem('nexus-one-token')
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    }
  }

  async function loadExams() {
    setLoading(true)
    try {
      const res = await fetch(API_URL, { headers: authHeaders() })
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      setExams(
        Array.isArray(data)
          ? data.map((e: any) => ({
              id: e.id,
              subject: e.subject,
              exam_date: e.exam_date || e.date,
            }))
          : []
      )
    } catch {
      setExams([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadExams()
  }, [])

  async function addExam() {
    const clean = subject.trim()
    if (clean === '' || date === '') return
    setSubject('')
    setDate('')
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ subject: clean, exam_date: date }),
      })
      if (res.ok) {
        const created = await res.json()
        const newExam: Exam = {
          id: created.id,
          subject: created.subject,
          exam_date: created.exam_date || created.date || date,
        }
        setExams((old) =>
          [...old, newExam].sort((a, b) =>
            a.exam_date.localeCompare(b.exam_date)
          )
        )
      }
    } catch {
      // ignore
    }
  }

  async function deleteExam(id: number) {
    setExams((old) => old.filter((e) => e.id !== id))
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
    } catch {
      // ignore
    }
  }

  return (
    <section className="nx-panel">
      <div className="nx-panel-glow" />

      <h3 className="nx-label relative mb-4">Exam Countdown</h3>

      {loading && (
        <p className="relative text-xs text-teal-200/50">Loading exams...</p>
      )}

      <ul className="relative space-y-2">
        {exams.map((e) => {
          const left = daysLeft(e.exam_date)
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
                <p className="text-[10px] text-teal-200/50">{e.exam_date}</p>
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

      {!loading && exams.length === 0 && (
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