import { useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const AGENT_URL = `${API_BASE}/api/v1/agent/action`
const CHAT_URL = `${API_BASE}/api/v1/ai/chat`

type Message = {
  from: 'user' | 'ai'
  text: string
}

type NexusPageProps = {
  onBack: () => void
  onNavigate: (label: string) => void
}

const starters = [
  'Go to ZERO APP',
  'Add a task: Revise Computer Networks tonight',
  'Save a note: Exam on 25th Dec',
  'Research how TCP works',
]

function NexusPage({ onBack, onNavigate }: NexusPageProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      from: 'ai',
      text: 'Welcome to NEXUS. You can chat, ask me to navigate, add tasks, save notes, or research topics.',
    },
  ])
  const [input, setInput] = useState('')
  const [waiting, setWaiting] = useState(false)

  function authHeaders() {
    const token = sessionStorage.getItem('nexus-one-token')
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    }
  }

  async function send(text: string) {
    const clean = text.trim()
    if (clean === '' || waiting) return

    setMessages((old) => [...old, { from: 'user', text: clean }])
    setInput('')
    setWaiting(true)

    try {
      // 1) Agent action (rule-based + AI classifier)
      const agentRes = await fetch(AGENT_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ prompt: clean }),
      })

      if (agentRes.ok) {
        const data = await agentRes.json()

        if (data.action === 'navigate' && data.target) {
          setMessages((old) => [
            ...old,
            { from: 'ai', text: `Opening ${data.target}...` },
          ])
          setTimeout(() => onNavigate(data.target), 500)
          return
        }

        if (data.action === 'add_task' && data.payload?.text) {
          await fetch(`${API_BASE}/api/v1/tasks`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ text: data.payload.text }),
          })
          setMessages((old) => [
            ...old,
            { from: 'ai', text: `Task added: "${data.payload.text}"` },
          ])
          return
        }

        if (data.action === 'add_note' && data.payload?.text) {
          await fetch(`${API_BASE}/api/v1/notes`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ text: data.payload.text }),
          })
          setMessages((old) => [
            ...old,
            { from: 'ai', text: `Note saved: "${data.payload.text}"` },
          ])
          return
        }

        if (data.action === 'add_exam' && data.payload?.subject) {
          await fetch(`${API_BASE}/api/v1/exams`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({
              subject: data.payload.subject,
              exam_date: data.payload.exam_date || '2026-12-31',
            }),
          })
          setMessages((old) => [
            ...old,
            { from: 'ai', text: `Exam added: ${data.payload.subject}` },
          ])
          return
        }

        if (data.reply) {
          setMessages((old) => [...old, { from: 'ai', text: data.reply }])
          return
        }
      }

      // 2) Fallback to plain chat
      const chatRes = await fetch(CHAT_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ message: clean }),
      })
      const chatData = await chatRes.json()
      setMessages((old) => [
        ...old,
        { from: 'ai', text: chatData.reply || 'No reply.' },
      ])
    } catch {
      setMessages((old) => [
        ...old,
        {
          from: 'ai',
          text: 'Backend unreachable. Make sure uvicorn is running on port 8000.',
        },
      ])
    } finally {
      setWaiting(false)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#d4af37]/70">MODULE 1 OF 7</p>
          <h2 className="nx-gradient-text font-display mt-1 text-3xl font-black">
            NEXUS
          </h2>
          <p className="mt-1 text-sm text-[#e6dcc5]/70">
            Universal AI command center. Ask, control, navigate, solve.
          </p>
        </div>
        <button onClick={onBack} className="nx-btn">
          ← BACK TO HOME
        </button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <div className="relative mb-4 flex items-center justify-between">
          <h3 className="nx-label">NEXUS Solver</h3>
          <button
            onClick={() =>
              setMessages([
                { from: 'ai', text: 'Fresh start. What would you like to do?' },
              ])
            }
            className="border border-white/10 px-3 py-1.5 text-xs text-[#e6dcc5]/70 hover:bg-white/10"
          >
            Clear
          </button>
        </div>

        <div className="relative h-[420px] space-y-3 overflow-y-auto border border-white/10 bg-black/20 p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={
                'max-w-[85%] whitespace-pre-wrap px-4 py-2.5 text-sm ' +
                (m.from === 'user'
                  ? 'ml-auto border border-[#d4af37]/40 bg-[#d4af37]/15 text-[#fff3c4]'
                  : 'border border-white/10 bg-white/[0.04] text-[#f5efe2]')
              }
            >
              {m.text}
            </div>
          ))}
          {waiting && (
            <div className="max-w-[85%] border border-[#d4af37]/20 bg-[#d4af37]/5 px-4 py-2.5 text-sm text-[#d4af37]/80">
              Processing command...
            </div>
          )}
        </div>

        <div className="relative mt-4 flex flex-wrap gap-2">
          {starters.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              disabled={waiting}
              className="border border-[#d4af37]/30 bg-white/5 px-3 py-1 text-xs text-[#e6c15c] hover:bg-[#d4af37]/15 disabled:opacity-40"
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
            placeholder="Tell NEXUS what to do... (e.g. 'Go to SKILLVERSE' or 'Add task: Study DBMS')"
            rows={2}
            className="nx-input min-w-0 flex-1 resize-none"
          />
          <button
            onClick={() => send(input)}
            disabled={waiting}
            className="nx-btn-solid self-end"
          >
            Send
          </button>
        </div>
      </div>
    </section>
  )
}

export default NexusPage