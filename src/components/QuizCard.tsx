import { useState } from 'react'

type Question = {
  q: string
  options: string[]
  answer: number
  explain: string
}

const questions: Question[] = [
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

function QuizCard() {
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const current = questions[index]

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

  function restart() {
    setIndex(0)
    setSelected(null)
    setScore(0)
    setFinished(false)
  }

  return (
    <section className="rounded-2xl border border-purple-400/20 bg-white/5 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-purple-100">
          🧪 Quick Quiz: Computer Networks
        </h3>
        {!finished && (
          <span className="text-xs text-purple-200/60">
            Question {index + 1} of {questions.length}
          </span>
        )}
      </div>

      {finished ? (
        <div className="text-center">
          <p className="text-4xl font-bold text-purple-200">
            {score} / {questions.length}
          </p>
          <p className="mt-2 text-sm text-purple-100/70">
            {score === questions.length
              ? 'Perfect score!'
              : score >= 3
                ? 'Good work. Review the ones you missed.'
                : 'Keep practising. Try again after revising.'}
          </p>
          <button
            onClick={restart}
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
                  key={opt}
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