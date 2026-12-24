import { useState } from 'react'

const BASE_URL = 'http://127.0.0.1:8000/api/v1/learning'

type QuizQuestion = {
  q: string
  options: string[]
  answer: number
  explain: string
}

type SkillversePageProps = {
  onBack: () => void
}

function SkillversePage({ onBack }: SkillversePageProps) {
  const [subject, setSubject] = useState('')
  const [topicsText, setTopicsText] = useState('')
  const [examDate, setExamDate] = useState('')
  const [plan, setPlan] = useState('')
  const [daysLeft, setDaysLeft] = useState<number | null>(null)
  const [planLoading, setPlanLoading] = useState(false)
  const [planError, setPlanError] = useState('')

  const [quizTopic, setQuizTopic] = useState('')
  const [quizCount, setQuizCount] = useState(5)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [quizLoading, setQuizLoading] = useState(false)
  const [quizError, setQuizError] = useState('')

  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  function authHeaders() {
    const token = sessionStorage.getItem('nexus-one-token')
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    }
  }

  async function makePlan() {
    setPlanError('')
    setPlan('')

    const topics = topicsText
      .split('\n')
      .map((t) => t.trim())
      .filter((t) => t !== '')

    if (subject.trim() === '') {
      setPlanError('Please enter the subject.')
      return
    }
    if (topics.length === 0) {
      setPlanError('Please enter at least one topic.')
      return
    }
    if (examDate === '') {
      setPlanError('Please pick the exam date.')
      return
    }

    setPlanLoading(true)
    try {
      const response = await fetch(BASE_URL + '/study-plan', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          subject: subject.trim(),
          topics,
          exam_date: examDate,
        }),
      })

      const data = await response.json().catch(() => null)
      if (!response.ok) {
        const detail =
          data && typeof data.detail === 'string'
            ? data.detail
            : 'Request failed (' + response.status + ')'
        setPlanError(detail)
        return
      }

      setPlan(data.plan)
      setDaysLeft(data.days_left)
    } catch {
      setPlanError('Could not reach the backend. Is it running on port 8000?')
    } finally {
      setPlanLoading(false)
    }
  }

  async function makeQuiz() {
    setQuizError('')
    setQuestions([])
    setCurrent(0)
    setSelected(null)
    setScore(0)
    setFinished(false)

    if (quizTopic.trim() === '') {
      setQuizError('Please enter a topic.')
      return
    }

    setQuizLoading(true)
    try {
      const response = await fetch(BASE_URL + '/quiz', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          subject: subject.trim() === '' ? 'General' : subject.trim(),
          topic: quizTopic.trim(),
          count: quizCount,
        }),
      })

      const data = await response.json().catch(() => null)
      if (!response.ok) {
        const detail =
          data && typeof data.detail === 'string'
            ? data.detail
            : 'Request failed (' + response.status + ')'
        setQuizError(detail)
        return
      }

      setQuestions(data.questions)
    } catch {
      setQuizError('Could not reach the backend. Is it running on port 8000?')
    } finally {
      setQuizLoading(false)
    }
  }

  function choose(i: number) {
    if (selected !== null) return
    setSelected(i)
    if (i === questions[current].answer) setScore((s) => s + 1)
  }

  function nextQuestion() {
    if (current + 1 >= questions.length) {
      setFinished(true)
    } else {
      setCurrent((n) => n + 1)
      setSelected(null)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-cyan-300/70">
            MODULE 5 OF 7
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            SKILLVERSE
          </h2>
          <p className="mt-1 text-sm text-purple-200/70">
            AI-powered study plans and quizzes.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← Back to Home
        </button>
      </div>

      {/* AI Study Plan */}
      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">
          AI Study Plan Generator
        </h3>

        <div className="relative space-y-3">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject (e.g. Computer Networks)"
            className="nx-input"
          />

          <textarea
            value={topicsText}
            onChange={(e) => setTopicsText(e.target.value)}
            placeholder={
              'One topic per line, e.g.\nOSI Model\nTCP and UDP\nRouting'
            }
            rows={5}
            className="nx-input resize-none"
          />

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm text-purple-200/70">Exam date:</label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="nx-input w-auto [color-scheme:dark]"
            />

            <button
              onClick={makePlan}
              disabled={planLoading}
              className="nx-btn"
            >
              {planLoading ? 'Generating...' : 'Generate AI plan'}
            </button>
          </div>

          {planError !== '' && (
            <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {planError}
            </p>
          )}

          {plan !== '' && (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200">
                  {daysLeft} days left
                </span>
                <span className="text-xs text-purple-200/60">
                  Generated by Gemini
                </span>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-purple-50">
                {plan}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* AI Quiz */}
      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">
          AI Quiz Generator
        </h3>

        <div className="relative space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={quizTopic}
              onChange={(e) => setQuizTopic(e.target.value)}
              placeholder="Topic (e.g. TCP/IP)"
              className="nx-input min-w-0 flex-1"
            />

            <input
              type="number"
              min={1}
              max={10}
              value={quizCount}
              onChange={(e) => setQuizCount(Number(e.target.value))}
              className="nx-input w-24"
            />

            <button
              onClick={makeQuiz}
              disabled={quizLoading}
              className="nx-btn"
            >
              {quizLoading ? 'Generating...' : 'Generate AI quiz'}
            </button>
          </div>

          {quizError !== '' && (
            <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {quizError}
            </p>
          )}

          {questions.length > 0 && !finished && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs text-purple-200/60">
                  Question {current + 1} of {questions.length}
                </span>
                <span className="text-xs text-cyan-200/70">
                  Score: {score}
                </span>
              </div>

              <p className="text-sm font-medium text-white">
                {questions[current].q}
              </p>

              <div className="space-y-2">
                {questions[current].options.map((opt, i) => {
                  let style =
                    'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                  if (selected !== null) {
                    if (i === questions[current].answer) {
                      style =
                        'border-emerald-400/60 bg-emerald-500/20 text-emerald-50'
                    } else if (i === selected) {
                      style = 'border-rose-400/60 bg-rose-500/20 text-rose-50'
                    } else {
                      style = 'border-white/10 bg-white/[0.03] opacity-50'
                    }
                  }
                  return (
                    <button
                      key={opt}
                      onClick={() => choose(i)}
                      className={
                        'w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-all duration-200 ' +
                        style
                      }
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>

              {selected !== null && (
                <div>
                  <p className="text-sm text-purple-100/80">
                    {selected === questions[current].answer
                      ? 'Correct. '
                      : 'Not quite. '}
                    {questions[current].explain}
                  </p>
                  <button onClick={nextQuestion} className="nx-btn mt-3">
                    {current + 1 >= questions.length
                      ? 'See score'
                      : 'Next question'}
                  </button>
                </div>
              )}
            </>
          )}

          {finished && (
            <div className="text-center">
              <p className="nx-gradient-text text-5xl font-black">
                {score} / {questions.length}
              </p>
              <p className="mt-2 text-sm text-purple-100/70">
                {score === questions.length
                  ? 'Perfect score!'
                  : score >= questions.length / 2
                    ? 'Good work. Review the ones you missed.'
                    : 'Keep practising. Try again after revising.'}
              </p>
              <button
                onClick={() => {
                  setQuestions([])
                  setFinished(false)
                }}
                className="nx-btn mt-4"
              >
                Generate another quiz
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default SkillversePage