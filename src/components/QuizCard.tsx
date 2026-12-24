import { useState } from 'react'
import { authHeaders } from '../authToken'

type Question = {
  q: string
  options: string[]
  answer: number
  explain: string
}

import { LEARNING_BASE } from '../config'
const API_URL = `${LEARNING_BASE}/quiz`

const builtIn: Question[] = [
  {
    q: 'How many layers does the OSI model have?',
    options: ['4', '5', '7', '9'],
    answer: 2,
    explain: 'The OSI model has 7 layers, from Physical up to Application.',
  },
  {
    q: 'Which protocol gives reliable, connection-oriented delivery?',
    options: ['UDP', 'TCP', 'IP', 'ICMP'],
    answer: 1,
    explain: 'TCP sets up a connection and resends lost data. UDP does not.',
  },
  {
    q: 'Which device forwards packets between different networks?',
    options: ['Hub', 'Repeater', 'Router', 'Bridge'],
    answer: 2,
    explain: 'A router uses IP addresses to move packets between networks.',
  },
  {
    q: 'How many bits are there in an IPv4 address?',
    options: ['16', '32', '64', '128'],
    answer: 1,
    explain: 'IPv4 addresses are 32 bits long. IPv6 addresses are 128 bits.',
  },
  {
    q: 'Which layer of the OSI model handles routing?',
    options: ['Data Link', 'Transport', 'Network', 'Session'],
    answer: 2,
    explain: 'The Network layer (layer 3) handles logical addressing and routing.',
  },
]

function isValidQuestion(item: any): item is Question {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.q === 'string' &&
    Array.isArray(item.options) &&
    item.options.length === 4 &&
    Number.isInteger(item.answer) &&
    item.answer >= 0 &&
    item.answer <= 3 &&
    typeof item.explain === 'string'
  )
}

function QuizCard() {
  const [questions, setQuestions] = useState<Question[]>(builtIn)
  const [title, setTitle] = useState('Computer Networks')
  const [isAI, setIsAI] = useState(false)

  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const current = questions[index]

  function resetProgress() {
    setIndex(0)
    setSelected(null)
    setScore(0)
    setFinished(false)
  }

  function choose(i: number) {
    if (selected !== null) return
    setSelected(i)
    if (i === current.answer) setScore((s) => s + 1)
  }

  function next() {
    if (index + 1 >= questions.length) {
      setFinished(true)
    } else {
      setIndex((n) => n + 1)
      setSelected(null)
    }
  }

  function useBuiltIn() {
    setQuestions(builtIn)
    setTitle('Computer Networks')
    setIsAI(false)
    setMessage('')
    resetProgress()
  }

  async function makeAIQuiz() {
    if (loading) return
    if (subject.trim() === '' || topic.trim() === '') {
      setMessage('Please type both a subject and a topic.')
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
          topic: topic.trim(),
          count: 5,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const list: Question[] = Array.isArray(data.questions)
          ? data.questions.filter(isValidQuestion)
          : []

        if (list.length === 0) {
          setMessage('The AI quiz came back in the wrong format. Please try again.')
        } else {
          setQuestions(list)
          setTitle(subject.trim() + ': ' + topic.trim())
          setIsAI(true)
          resetProgress()
        }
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
      <h3 className="mb-3 text-lg font-semibold text-purple-100">
        🧪 Quick Quiz
      </h3>

      <div className="mb-4 flex flex-wrap gap-2">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60"
        />
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Topic"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60"
        />
        <button
          onClick={makeAIQuiz}
          disabled={loading}
          className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500 disabled:opacity-50"
        >
          {loading ? 'Thinking...' : 'Make AI quiz'}
        </button>
      </div>

      {message !== '' && (
        <p className="mb-3 text-sm text-red-300">{message}</p>
      )}

      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-purple-200">{title}</p>
        {!finished && (
          <span className="text-xs text-purple-200/60">
            Question {index + 1} of {questions.length}
          </span>
        )}
      </div>

      {isAI && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs text-purple-200/60">
            AI-written quiz. It can contain mistakes, so check important answers.
          </p>
          <button
            onClick={useBuiltIn}
            className="shrink-0 rounded-lg border border-white/10 px-2 py-1 text-xs text-purple-100 transition hover:bg-white/10"
          >
            Back to built-in quiz
          </button>
        </div>
      )}

      {finished ? (
        <div className="text-center">
          <p className="text-4xl font-bold text-purple-200">
            {score} / {questions.length}
          </p>
          <p className="mt-2 text-sm text-purple-100/70">
            {score === questions.length
              ? 'Perfect score!'
              : score >= Math.ceil(questions.length * 0.6)
                ? 'Good work. Review the ones you missed.'
                : 'Keep practising. Try again after revising.'}
          </p>
          <button
            onClick={resetProgress}
            className="mt-4 rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm font-medium text-white">{current.q}</p>

          <div className="space-y-2">
            {current.options.map((opt, i) => {
              let style = 'border-white/10 bg-white/5 hover:bg-white/10'
              if (selected !== null) {
                if (i === current.answer) {
                  style = 'border-green-400/60 bg-green-500/20'
                } else if (i === selected) {
                  style = 'border-red-400/60 bg-red-500/20'
                } else {
                  style = 'border-white/10 bg-white/5 opacity-60'
                }
              }
              return (
                <button
                  key={i}
                  onClick={() => choose(i)}
                  className={
                    'w-full rounded-xl border px-3 py-2 text-left text-sm transition ' +
                    style
                  }
                >
                  {opt}
                </button>
              )
            })}
          </div>

          {selected !== null && (
            <div className="mt-3">
              <p className="text-sm text-purple-100/80">
                {selected === current.answer ? '✅ Correct. ' : '❌ Not quite. '}
                {current.explain}
              </p>
              <button
                onClick={next}
                className="mt-3 rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500"
              >
                {index + 1 >= questions.length ? 'See score' : 'Next question'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default QuizCard