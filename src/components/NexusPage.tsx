import { useState } from 'react'

type Message = {
  from: 'user' | 'ai'
  text: string
}

const API_URL = 'http://127.0.0.1:8000/api/v1/ai/chat'

const starters = [
  'Break this problem into steps:',
  'Explain this topic simply:',
  'Make a quick plan for:',
  'What should I focus on first for:',
]

type NexusPageProps = {
  onBack: () => void
}

function NexusPage({ onBack }: NexusPageProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      from: 'ai',
      text: 'Welcome to NEXUS. Ask me anything, and I will break it into clear steps.',
    },
  ])
  const [input, setInput] = useState('')
  const [waiting, setWaiting] = useState(false)

  async function send(text: string) {
    const clean = text.trim()
    if (clean === '' || waiting) return

    setMessages((old) => [...old, { from: 'user', text: clean }])
    setInput('')
    setWaiting(true)

    try {
      const token = sessionStorage.getItem('nexus-one-token')

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: JSON.stringify({ message: clean }),
      })

      if (!response.ok) {
        throw new Error('Backend returned ' + response.status)
      }

      const data = await response.json()
      setMessages((old) => [...old, { from: 'ai', text: data.reply }])
    } catch {
      setMessages((old) => [
        ...old,
        {
          from: 'ai',
          text: 'I could not reach the AI backend. Check that it is running on port 8000.',
        },
      ])
    } finally {
      setWaiting(false)
    }
  }

  function clearChat() {
    setMessages([
      {
        from: 'ai',
        text: 'Fresh start. What would you like to solve?',
      },
    ])
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-cyan-300/70">
            MODULE 1 OF 7
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            NEXUS
          </h2>
          <p className="mt-1 text-sm text-purple-200/70">
            Universal problem solver. Ask, plan and solve.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← Back to Home
        </button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />

        <div className="relative mb-4 flex items-center justify-between">
          <h3 className="nx-label">NEXUS Solver</h3>
          <button
            onClick={clearChat}
            className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-purple-200/70 transition hover:bg-white/10 hover:text-white"
          >
            Clear chat
          </button>
        </div>

        <div className="relative h-[420px] space-y-3 overflow-y-auto rounded-2xl border border-white/10 bg-black/20 p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={
                'max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ' +
                (m.from === 'user'
                  ? 'ml-auto bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_4px_16px_rgba(168,85,247,0.4)]'
                  : 'border border-white/10 bg-white/[0.06] text-purple-50')
              }
            >
              {m.text}
            </div>
          ))}

          {waiting && (
            <div className="max-w-[85%] rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm text-cyan-200/70">
              Thinking...
            </div>
          )}
        </div>

        <div className="relative mt-4 flex flex-wrap gap-2">
          {starters.map((s) => (
            <button
              key={s}
              onClick={() => setInput(s + ' ')}
              disabled={waiting}
              className="rounded-full border border-violet-400/30 bg-white/5 px-3 py-1 text-xs text-violet-100 transition hover:bg-violet-600/40 disabled:opacity-40"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative mt-3 flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send(input)
              }
            }}
            placeholder="Ask NEXUS anything... (Enter to send, Shift+Enter for new line)"
            rows={2}
            className="nx-input min-w-0 flex-1 resize-none"
          />
          <button
            onClick={() => send(input)}
            disabled={waiting}
            className="nx-btn self-end"
          >
            {waiting ? '...' : 'Send'}
          </button>
        </div>
      </div>
    </section>
  )
}

export default NexusPage