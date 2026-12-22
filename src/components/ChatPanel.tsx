import { useState } from 'react'
import { authHeaders } from '../authToken'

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
      text: 'Hi! I am the NEXUS assistant. How can I help you today?',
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

    let reply = ''
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ message: clean }),
      })
      if (response.status === 401) {
        reply = 'Your sign-in has expired. Please sign out and sign in again.'
      } else if (!response.ok) {
        reply = 'The backend returned an error (code ' + response.status + ').'
      } else {
        const data = await response.json()
        reply = data.reply
      }
    } catch {
      reply =
        'I cannot reach the backend. Please check that the backend server is running.'
    }

    setMessages((old) => [...old, { from: 'ai', text: reply }])
    setWaiting(false)
  }

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-white/10 bg-white/5 backdrop-blur-xl">
      <div className="border-b border-white/10 p-4">
        <p className="font-semibold text-purple-200">NEXUS Assistant</p>
        <p className="text-xs text-purple-200/60">Your AI companion</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              'max-w-[90%] rounded-2xl px-3 py-2 text-sm ' +
              (m.from === 'user'
                ? 'ml-auto bg-purple-600 text-white'
                : 'bg-white/10 text-purple-50')
            }
          >
            {m.text}
          </div>
        ))}
        {waiting && (
          <div className="max-w-[90%] rounded-2xl bg-white/10 px-3 py-2 text-sm text-purple-200/60">
            Thinking...
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 px-4 pb-3">
        {quickQuestions.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            className="rounded-full border border-purple-400/30 bg-white/5 px-3 py-1 text-xs text-purple-100 transition hover:bg-purple-600/40"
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
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60"
        />
        <button
          onClick={() => send(input)}
          className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500"
        >
          Send
        </button>
      </div>
    </aside>
  )
}

export default ChatPanel