import { useRef, useState } from 'react'
import { jsonAuthHeaders } from '../utils/api'
import { API_BASE } from '../config'

export default function VoiceAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [reply, setReply] = useState('Ask me anything.')
  const [busy, setBusy] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const playing = useRef<AudioBufferSourceNode | null>(null)

  const w = window as any
  const Recognition = w.Capacitor?.isNativePlatform?.() ? null : w.SpeechRecognition || w.webkitSpeechRecognition

  function unlock() {
    audio.current ??= new AudioContext()
    audio.current.resume()
    playing.current?.stop()
  }

  async function post(path: string, body: object) {
    const res = await fetch(`${API_BASE}/api/v1/${path}`, {
      method: 'POST',
      headers: jsonAuthHeaders(),
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.detail || 'Request failed')
    return res
  }

  async function ask(question: string) {
    if (!question.trim() || busy) return
    setBusy(true)
    setInput('')
    setReply('Thinking...')
    try {
      const raw = await (await post('ai/chat/stream', { message: question })).text()
      let answer = ''
      for (const line of raw.split('\n\n')) {
        const piece = line.replace(/^data:\s*/, '')
        if (piece && piece !== '[DONE]' && piece !== '[stream-error]') {
          try { answer += JSON.parse(piece) } catch { answer += piece }
        }
      }
      if (!answer) throw new Error('No answer. Try again.')
      setReply(answer)
      const speech = await post('voice/speak', { text: answer.replace(/[*#`_]/g, '').slice(0, 1500) })
      const sound = await audio.current!.decodeAudioData(await speech.arrayBuffer())
      const source = audio.current!.createBufferSource()
      source.buffer = sound
      source.connect(audio.current!.destination)
      source.start()
      playing.current = source
    } catch (err: any) {
      setReply((old) => (old === 'Thinking...' ? err.message : `${old}\n\n(${err.message})`))
    } finally {
      setBusy(false)
    }
  }

  function listen() {
    unlock()
    const mic = new Recognition()
    mic.lang = 'en-IN'
    mic.onresult = (e: any) => ask(e.results[0][0].transcript)
    mic.onerror = () => setReply('I could not hear you. Please allow the microphone or type.')
    setReply('Listening...')
    mic.start()
  }

  return (
    <div className="fixed bottom-24 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="w-72 rounded-2xl border border-white/10 bg-[#0B0E1E] p-3 text-sm text-white shadow-2xl">
          <p className="max-h-60 overflow-y-auto whitespace-pre-wrap">{reply}</p>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              unlock()
              ask(input)
            }}
          >
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type..." className="nx-input min-w-0 flex-1" />
            {Recognition && <button type="button" onClick={listen} disabled={busy} aria-label="Speak">🎤</button>}
            <button type="submit" disabled={busy} className="nx-btn-solid">Ask</button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen(!open)} className="nx-btn-solid rounded-full">
        {open ? 'Close' : '🔊 Voice'}
      </button>
    </div>
  )
}
