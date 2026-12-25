import { useState } from 'react'

type Message = {
  from: 'user' | 'ai'
  text: string
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const STREAM_URL = `${API_BASE}/api/v1/ai/chat/stream`
const CLEAR_URL = `${API_BASE}/api/v1/ai/chat/clear`

const quickQuestions = [
  "What's on my agenda?",
  'Show my top priorities',
  'Make a study plan',
  'Explain a topic',
]

function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([
    { from: 'ai', text: 'Hi! I am the Nexus assistant. How can I help today?' },
  ])
  const [input, setInput] = useState('')
  const [waiting, setWaiting] = useState(false)

  function authHeaders() {
    const token = sessionStorage.getItem('nexus-one-token')
    return token ? { Authorization: 'Bearer ' + token } : {}
  }

  async function send(text: string) {
    const clean = text.trim()
    if (clean === '' || waiting) return

    setMessages((old) => [
      ...old,
      { from: 'user', text: clean },
      { from: 'ai', text: '' },
    ])
    setInput('')
    setWaiting(true)

    try {
      const response = await fetch(STREAM_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ message: clean }),
      })

      if (!response.ok || !response.body) {
        throw new Error('Stream failed ' + response.status)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let current = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        let idx
        while ((idx = buffer.indexOf('\n\n')) !== -1) {
          const line = buffer.slice(0, idx).trim()
          buffer = buffer.slice(idx + 2)
          if (!line.startsWith('data:')) continue
          const piece = line.slice(5).trim()
          if (piece === '[DONE]') continue
          if (piece === '[stream-error]') {
            current += '\n[Stream error]'
          } else {
            current += piece
          }
          setMessages((old) => {
            const copy = [...old]
            copy[copy.length - 1] = { from: 'ai', text: current }
            return copy
          })
        }
      }
    } catch (err: any) {
      setMessages((old) => {
        const copy = [...old]
        copy[copy.length - 1] = {
          from: 'ai',
          text: 'Stream error: ' + (err?.message || 'unknown'),
        }
        return copy
      })
    } finally {
      setWaiting(false)
    }
  }

  async function clearMemory() {
    try {
      await fetch(CLEAR_URL, { method: 'POST', headers: authHeaders() })
      setMessages([{ from: 'ai', text: 'Memory cleared.' }])
    } catch {
      // ignore
    }
  }

  return (
    <aside className="flex w-80 min-w-[20rem] shrink-0 flex-col border-l border-[#8055FF]/20 bg-[#0B0E1E]/70 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-[#8055FF]/15 p-4">
        <div>
          <p className="text-sm font-bold text-white">Nexus Assistant</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9D8CFF]">
            Streaming · Memory on
          </p>
        </div>
        <button
          onClick={clearMemory}
          className="rounded-lg border border-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/50 transition hover:bg-white/10 hover:text-white"
        >
          Clear
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              'max-w-[90%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-xs leading-relaxed ' +
              (m.from === 'user'
                ? 'ml-auto rounded-br-sm bg-gradient-to-br from-[#8055FF] to-[#A78BFA] text-white'
                : 'rounded-bl-sm border border-[#8055FF]/20 bg-white/[0.05] text-[#EAF0FF]')
            }
          >
            {m.text || (waiting ? '…' : '')}
          </div>
        ))}
        {waiting && (
          <div className="max-w-[90%] rounded-2xl border border-[#8055FF]/20 bg-[#8055FF]/5 px-3 py-2 text-xs text-[#B18CFF]">
            Thinking…
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 px-4 pb-3">
        {quickQuestions.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            disabled={waiting}
            className="rounded-full border border-[#8055FF]/25 bg-white/[0.03] px-2.5 py-1 text-[10px] font-medium text-[#C4B5FD] transition hover:border-[#9D8CFF]/60 hover:bg-[#8055FF]/15 disabled:opacity-40"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="flex gap-2 border-t border-[#8055FF]/15 p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send(input)
          }}
          placeholder="Ask anything..."
          className="nx-input min-w-0 flex-1"
        />
        <button onClick={() => send(input)} disabled={waiting} className="nx-btn-solid">
          Send
        </button>
      </div>
    </aside>
  )
}

export default ChatPanel