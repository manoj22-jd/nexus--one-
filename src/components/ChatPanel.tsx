import { useState } from 'react'

type Message = {
  from: 'user' | 'ai'
  text: string
}

const API_URL = 'http://127.0.0.1:8000/api/v1/ai/chat'

const quickQuestions = [
  "What's on my agenda?",
  'Show my top priorities',
  'Make a study plan',
  'Explain a topic',
]

function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([
    {
      from: 'ai',
      text: 'Hi Manoj! I am the NEXUS assistant. How can I help you today?',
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
          text: 'I could not reach the backend. Is the backend server running on port 8000?',
        },
      ])
    } finally {
      setWaiting(false)
    }
  }

  return (
    <aside className="flex w-80 min-w-[20rem] shrink-0 flex-col border-l border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] backdrop-blur-2xl">
      <div className="border-b border-white/10 p-4">
        <p className="font-semibold text-violet-200">NEXUS Assistant</p>
        <p className="text-xs text-cyan-200/50">Powered by Gemini</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              'max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ' +
              (m.from === 'user'
                ? 'ml-auto bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_4px_16px_rgba(168,85,247,0.4)]'
                : 'border border-white/10 bg-white/[0.06] text-purple-50')
            }
          >
            {m.text}
          </div>
        ))}

        {waiting && (
          <div className="max-w-[90%] rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-cyan-200/70">
            Thinking...
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 px-4 pb-3">
        {quickQuestions.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            disabled={waiting}
            className="rounded-full border border-violet-400/30 bg-white/5 px-3 py-1 text-xs text-violet-100 transition hover:bg-violet-600/40 disabled:opacity-40"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="flex gap-2 border-t border-white/10 p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send(input)
          }}
          placeholder="Ask anything..."
          className="nx-input min-w-0 flex-1"
        />
        <button
          onClick={() => send(input)}
          disabled={waiting}
          className="nx-btn"
        >
          Send
        </button>
      </div>
    </aside>
  )
}

export default ChatPanel