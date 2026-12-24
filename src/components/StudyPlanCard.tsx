import { useState } from 'react'
import { authHeaders } from '../authToken'


type PlanDay = {
  label: string
  items: string[]
}

import { LEARNING_BASE } from '../config'
const API_URL = `${LEARNING_BASE}/study-plan`

function buildPlan(topics: string[], examDate: string): PlanDay[] | string {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const exam = new Date(examDate + 'T00:00:00')
  const days = Math.round((exam.getTime() - today.getTime()) / 86400000)

  if (days < 2) return 'The exam must be at least 2 days away to make a plan.'
  if (topics.length === 0) return 'Please enter at least one topic.'

  const learningDays = days - 1
  const buckets: string[][] = Array.from({ length: learningDays }, () => [])

  topics.forEach((topic, i) => {
    const d = Math.floor((i * learningDays) / topics.length)
    buckets[d].push(topic)
  })

  const plan: PlanDay[] = buckets.map((items, i) => {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    const label =
      'Day ' +
      (i + 1) +
      ' - ' +
      date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    return {
      label,
      items: items.length > 0 ? items : ['Practice questions and revise earlier topics'],
    }
  })

  const last = new Date(today)
  last.setDate(today.getDate() + learningDays)
  plan.push({
    label:
      'Day ' +
      days +
      ' - ' +
      last.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    items: ['Full revision of all topics', 'Solve past question papers'],
  })

  return plan
}

function StudyPlanCard() {
  const [subject, setSubject] = useState('')
  const [topicsText, setTopicsText] = useState('')
  const [date, setDate] = useState('')
  const [plan, setPlan] = useState<PlanDay[] | null>(null)
  const [aiLines, setAiLines] = useState<string[] | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function getTopics() {
    return topicsText
      .split('\n')
      .map((t) => t.trim())
      .filter((t) => t !== '')
  }

  function generate() {
    setAiLines(null)
    if (date === '') {
      setPlan(null)
      setMessage('Please pick the exam date.')
      return
    }

    const result = buildPlan(getTopics(), date)
    if (typeof result === 'string') {
      setPlan(null)
      setMessage(result)
    } else {
      setPlan(result)
      setMessage('')
    }
  }

  async function generateAI() {
    if (loading) return
    setPlan(null)
    setAiLines(null)

    const topics = getTopics()
    if (subject.trim() === '') {
      setMessage('Please type the subject name.')
      return
    }
    if (topics.length === 0) {
      setMessage('Please enter at least one topic.')
      return
    }
    if (date === '') {
      setMessage('Please pick the exam date.')
      return
    }

    setMessage('')
    setLoading(true)
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          subject: subject.trim(),
          topics,
          exam_date: date,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const lines = String(data.plan)
          .split('\n')
          .map((l: string) => l.trim())
          .filter((l: string) => l !== '')
        setAiLines(lines)
      } else {
        let detail = ''
        try {
          const body = await response.json()
          if (typeof body.detail === 'string') detail = body.detail
        } catch {
          // no readable detail
        }
        setMessage(
          detail !== ''
            ? detail
            : 'The backend returned an error (code ' + response.status + ').'
        )
      }
    } catch {
      setMessage(
        'I cannot reach the backend. Check that the backend server is running.'
      )
    }
    setLoading(false)
  }

  return (
    <section className="rounded-2xl border border-purple-400/20 bg-white/5 p-5 backdrop-blur-xl">
      <h3 className="mb-4 text-lg font-semibold text-purple-100">
        📅 Study Plan Generator
      </h3>

      <input
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Subject (needed for the AI plan)"
        className="mb-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60"
      />

      <textarea
        value={topicsText}
        onChange={(e) => setTopicsText(e.target.value)}
        placeholder={'Type one topic per line, for example:\nOSI Model\nTCP and UDP\nRouting'}
        rows={5}
        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60"
      />

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="text-sm text-purple-200/70">Exam date:</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none [color-scheme:dark] focus:border-purple-400/60"
        />
        <button
          onClick={generate}
          className="rounded-xl border border-purple-400/40 bg-white/5 px-4 py-2 text-sm font-medium transition hover:bg-white/10"
        >
          Make plan
        </button>
        <button
          onClick={generateAI}
          disabled={loading}
          className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500 disabled:opacity-50"
        >
          {loading ? 'Thinking...' : 'Make AI plan'}
        </button>
      </div>

      {message !== '' && (
        <p className="mt-3 text-sm text-red-300">{message}</p>
      )}

      {plan !== null && (
        <ul className="mt-4 space-y-2">
          {plan.map((d) => (
            <li key={d.label} className="rounded-xl bg-white/5 px-3 py-2">
              <p className="text-sm font-semibold text-purple-200">{d.label}</p>
              <ul className="mt-1 list-disc pl-5 text-sm text-white">
                {d.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      {aiLines !== null && (
        <div className="mt-4">
          <p className="mb-2 text-xs text-purple-200/60">
            AI-written plan. Check it before you follow it.
          </p>
          <ul className="space-y-2">
            {aiLines.map((line, i) => (
              <li
                key={i}
                className="rounded-xl bg-white/5 px-3 py-2 text-sm text-white"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default StudyPlanCard