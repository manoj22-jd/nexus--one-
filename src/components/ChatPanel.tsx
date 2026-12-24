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

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)

    try {
      const token = sessionStorage.getItem('nexus-one-token')

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: JSON.stringify({ message: clean }),
        signal: controller.signal,
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        const detail =
          data && typeof data.detail === 'string'
            ? data.detail
            : 'Backend error ' + response.status
        throw new Error(detail)
      }

      setMessages((old) => [...old, { from: 'ai', text: data.reply }])
    } catch (err: any) {
      const msg =
        err?.name === 'AbortError'
          ? 'The AI took too long to reply. Try a shorter question.'
          : 'Backend error: ' + (err?.message || 'Could not reach port 8000')
      setMessages((old) => [...old, { from: 'ai', text: msg }])
    } finally {
      clearTimeout(timeout)
      setWaiting(false)
    }
  }

  return (
    <aside className="flex w-80 min-w-[20rem] shrink-0 flex-col border-l border-[#00f5d4]/20 bg-[#04020b]/95 backdrop-blur-xl">
      <div className="border-b border-[#00f5d4]/15 p-4">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00f5d4]">
          NEXUS Assistant
        </p>
        <p className="mt-0.5 text-[10px] tracking-wider text-teal-200/50">
          POWERED BY GEMINI
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              'max-w-[92%] whitespace-pre-wrap px-3 py-2 text-xs leading-relaxed ' +
              (m.from === 'user'
                ? 'ml-auto border border-[#00f5d4]/40 bg-[#00f5d4]/15 text-white'
                : 'border border-white/10 bg-white/[0.03] text-teal-50')
            }
          >
            {m.text}
          </div>
        ))}

        {waiting && (
          <div className="max-w-[92%] border border-[#00f5d4]/20 bg-[#00f5d4]/5 px-3 py-2 text-xs text-[#00f5d4]/80">
            Thinking...
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 px-4 pb-3">
        {quickQuestions.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            disabled={waiting}
            className="border border-[#00f5d4]/25 bg-white/[0.02] px-2.5 py-1 text-[10px] text-teal-100 transition hover:border-[#00f5d4]/60 hover:bg-[#00f5d4]/10 disabled:opacity-40"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="flex gap-2 border-t border-[#00f5d4]/15 p-4">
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