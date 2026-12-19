import { useState } from 'react'

type PlanDay = {
  label: string
  items: string[]
}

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
  const [topicsText, setTopicsText] = useState('')
  const [date, setDate] = useState('')
  const [plan, setPlan] = useState<PlanDay[] | null>(null)
  const [message, setMessage] = useState('')

  function generate() {
    if (date === '') {
      setPlan(null)
      setMessage('Please pick the exam date.')
      return
    }
    const topics = topicsText
      .split('\n')
      .map((t) => t.trim())
      .filter((t) => t !== '')

    const result = buildPlan(topics, date)
    if (typeof result === 'string') {
      setPlan(null)
      setMessage(result)
    } else {
      setPlan(result)
      setMessage('')
    }
  }

  return (
    <section className="rounded-2xl border border-purple-400/20 bg-white/5 p-5 backdrop-blur-xl">
      <h3 className="mb-4 text-lg font-semibold text-purple-100">
        📅 Study Plan Generator
      </h3>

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
          className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500"
        >
          Make plan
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
    </section>
  )
}

export default StudyPlanCard