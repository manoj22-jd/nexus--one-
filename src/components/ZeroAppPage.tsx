import { useEffect, useRef, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const API_URL = `${API_BASE}/api/v1/ai/chat`
const AGENT_URL = `${API_BASE}/api/v1/agent/action`

type Action = {
  id: number
  time: string
  command: string
  result: string
}

const LANGUAGES = [
  { code: 'en-IN', label: 'English (India)', prompt: 'English', stt: 'en-IN' },
  { code: 'en-US', label: 'English (US)', prompt: 'English', stt: 'en-US' },
  { code: 'hi-IN', label: 'हिन्दी (Hindi)', prompt: 'Hindi', stt: 'hi-IN' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ (Kannada)', prompt: 'Kannada', stt: 'kn-IN' },
  { code: 'mr-IN', label: 'मराठी (Marathi)', prompt: 'Marathi', stt: 'mr-IN' },
  { code: 'es-ES', label: 'Español (Spanish)', prompt: 'Spanish', stt: 'es-ES' },
  { code: 'fr-FR', label: 'Français (French)', prompt: 'French', stt: 'fr-FR' },
  { code: 'de-DE', label: 'Deutsch (German)', prompt: 'German', stt: 'de-DE' },
  { code: 'ja-JP', label: '日本語 (Japanese)', prompt: 'Japanese', stt: 'ja-JP' },
]

const HISTORY_KEY = 'nexus-zero-history'
const LANG_KEY = 'nexus-zero-lang'

type ZeroAppPageProps = {
  onBack: () => void
}

function ZeroAppPage({ onBack }: ZeroAppPageProps) {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [reply, setReply] = useState('')
  const [waiting, setWaiting] = useState(false)
  const [history, setHistory] = useState<Action[]>(() => {
    try {
      const raw = sessionStorage.getItem(HISTORY_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })
  const [error, setError] = useState('')
  const [supported, setSupported] = useState(true)
  const [voiceOn, setVoiceOn] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [voiceName, setVoiceName] = useState('')
  const [conversationActive, setConversationActive] = useState(false)
  const [langCode, setLangCode] = useState(() => {
    try {
      return sessionStorage.getItem(LANG_KEY) || 'en-IN'
    } catch {
      return 'en-IN'
    }
  })

  const recognitionRef = useRef<any>(null)
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])
  const activeRef = useRef(false)
  const busyRef = useRef(false)
  const restartTimerRef = useRef<any>(null)

  // Load voices for current language
  useEffect(() => {
    if (!('speechSynthesis' in window)) return

    function loadVoices() {
      const voices = window.speechSynthesis.getVoices()
      voicesRef.current = voices
      const picked = pickVoiceFor(langCode)
      if (picked) setVoiceName(picked.name + ' (' + picked.lang + ')')
    }

    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices
  }, [langCode])

  useEffect(() => {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)))
    } catch {
      // ignore
    }
  }, [history])

  useEffect(() => {
    try {
      sessionStorage.setItem(LANG_KEY, langCode)
    } catch {
      // ignore
    }
  }, [langCode])

  function pickVoiceFor(code: string): SpeechSynthesisVoice | undefined {
    const voices = voicesRef.current.length
      ? voicesRef.current
      : window.speechSynthesis.getVoices()

    const exact = voices.find((v) => v.lang.toLowerCase() === code.toLowerCase())
    if (exact) return exact

    const base = code.split('-')[0].toLowerCase()
    const sameLang = voices.find((v) => v.lang.toLowerCase().startsWith(base))
    if (sameLang) return sameLang

    return (
      voices.find((v) => /natural|neural|google/i.test(v.name) && v.lang.startsWith('en')) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      voices[0]
    )
  }

  function cleanForSpeech(text: string): string {
    return text
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/[*_#`>~]/g, '')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
      .replace(/\s+/g, ' ')
      .replace(/\.{3,}/g, '.')
      .trim()
  }

  function splitIntoSentences(text: string): string[] {
    const raw = text.split(/(?<=[.!?।])\s+/)
    const chunks: string[] = []
    let current = ''
    for (const s of raw) {
      if ((current + ' ' + s).trim().length > 150) {
        if (current) chunks.push(current.trim())
        current = s
      } else {
        current = (current + ' ' + s).trim()
      }
    }
    if (current) chunks.push(current.trim())
    return chunks
  }

  function speak(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (!voiceOn) {
        resolve()
        return
      }
      if (!('speechSynthesis' in window)) {
        resolve()
        return
      }

      window.speechSynthesis.cancel()
      setSpeaking(true)

      const cleaned = cleanForSpeech(text)
      if (cleaned === '') {
        setSpeaking(false)
        resolve()
        return
      }

      const chunks = splitIntoSentences(cleaned)
      const voice = pickVoiceFor(langCode)
      let index = 0

      function speakNext() {
        if (index >= chunks.length) {
          setSpeaking(false)
          resolve()
          return
        }
        const chunk = chunks[index]
        const utterance = new SpeechSynthesisUtterance(chunk)
        utterance.lang = voice?.lang || langCode
        if (voice) utterance.voice = voice
        utterance.rate = 0.92
        utterance.pitch = 1.0
        utterance.volume = 1.0

        utterance.onend = () => {
          index++
          speakNext()
        }
        utterance.onerror = () => {
          index++
          speakNext()
        }

        window.speechSynthesis.speak(utterance)
      }

      speakNext()
    })
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  // Speech recognition setup
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      setSupported(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = langCode
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.continuous = false

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript
      setTranscript(text)
      setListening(false)
      runCommand(text)
    }

    recognition.onerror = (event: any) => {
      setListening(false)
      if (event.error === 'not-allowed') {
        setError('Microphone permission was denied. Allow it in the browser.')
        stopConversation()
      } else if (event.error === 'no-speech') {
        if (activeRef.current && !busyRef.current) {
          restartTimerRef.current = setTimeout(() => startListening(), 600)
        }
      } else if (event.error === 'aborted') {
        // user stopped
      } else {
        setError('Voice error: ' + event.error)
      }
    }

    recognition.onend = () => {
      setListening(false)
      if (activeRef.current && !busyRef.current) {
        restartTimerRef.current = setTimeout(() => startListening(), 400)
      }
    }

    recognitionRef.current = recognition
  }, [langCode])

  function startListening() {
    if (busyRef.current) return
    setError('')
    setTranscript('')
    if (!recognitionRef.current) {
      setError('Speech recognition is not supported.')
      return
    }
    try {
      recognitionRef.current.lang = langCode
      recognitionRef.current.start()
      setListening(true)
    } catch {
      setListening(false)
    }
  }

  function stopListening() {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current)
      restartTimerRef.current = null
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // ignore
      }
    }
    setListening(false)
  }

  function startConversation() {
    activeRef.current = true
    setConversationActive(true)
    stopSpeaking()
    startListening()
  }

  function stopConversation() {
    activeRef.current = false
    setConversationActive(false)
    stopSpeaking()
    stopListening()
  }

  function toggleConversation() {
    if (activeRef.current) stopConversation()
    else startConversation()
  }

  async function runCommand(text: string) {
    const clean = text.trim()
    if (clean === '') return

    busyRef.current = true
    setWaiting(true)
    setError('')
    stopSpeaking()
    stopListening()

    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })

    const token = sessionStorage.getItem('nexus-one-token')
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    }

    // 1) Try voice-to-action first ("Add a task: ...", "Save a note: ...", etc.)
    try {
      const agentRes = await fetch(AGENT_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({ prompt: clean }),
      })

      if (agentRes.ok) {
        const action = await agentRes.json()

        if (action.action === 'add_task' && action.payload?.text) {
          await fetch(`${API_BASE}/api/v1/tasks`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ text: action.payload.text }),
          })
          const msg = `Task added: "${action.payload.text}"`
          setReply(msg)
          setHistory((old) => [
            { id: Date.now(), time: now, command: clean, result: msg },
            ...old,
          ])
          await speak(msg)
          setWaiting(false)
          busyRef.current = false
          if (activeRef.current) {
            restartTimerRef.current = setTimeout(() => {
              if (activeRef.current && !busyRef.current) startListening()
            }, 350)
          }
          return
        }

        if (action.action === 'add_note' && action.payload?.text) {
          await fetch(`${API_BASE}/api/v1/notes`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ text: action.payload.text }),
          })
          const msg = `Note saved: "${action.payload.text}"`
          setReply(msg)
          setHistory((old) => [
            { id: Date.now(), time: now, command: clean, result: msg },
            ...old,
          ])
          await speak(msg)
          setWaiting(false)
          busyRef.current = false
          if (activeRef.current) {
            restartTimerRef.current = setTimeout(() => {
              if (activeRef.current && !busyRef.current) startListening()
            }, 350)
          }
          return
        }

        if (action.action === 'add_exam' && action.payload?.subject) {
          await fetch(`${API_BASE}/api/v1/exams`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              subject: action.payload.subject,
              exam_date: action.payload.exam_date || '2026-12-31',
            }),
          })
          const msg = `Exam added: ${action.payload.subject}`
          setReply(msg)
          setHistory((old) => [
            { id: Date.now(), time: now, command: clean, result: msg },
            ...old,
          ])
          await speak(msg)
          setWaiting(false)
          busyRef.current = false
          if (activeRef.current) {
            restartTimerRef.current = setTimeout(() => {
              if (activeRef.current && !busyRef.current) startListening()
            }, 350)
          }
          return
        }
      }
    } catch {
      // fall through to normal chat
    }

    // 2) Normal AI chat fallback
    const langObj = LANGUAGES.find((l) => l.code === langCode)
    const prompt =
      `Reply ONLY in ${langObj?.prompt || 'English'}.\n` + `User command: ${clean}`

    let spokenText = ''

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: prompt }),
      })

      if (!response.ok) {
        throw new Error('Backend returned ' + response.status)
      }

      const data = await response.json()
      spokenText = data.reply
      setReply(data.reply)
      setHistory((old) => [
        { id: Date.now(), time: now, command: clean, result: data.reply },
        ...old,
      ])
    } catch {
      spokenText = 'Could not reach the backend.'
      setError(spokenText)
      setHistory((old) => [
        { id: Date.now(), time: now, command: clean, result: spokenText },
        ...old,
      ])
    }

    setWaiting(false)
    await speak(spokenText)
    busyRef.current = false

    if (activeRef.current) {
      restartTimerRef.current = setTimeout(() => {
        if (activeRef.current && !busyRef.current) startListening()
      }, 350)
    }
  }

  function resetConversation() {
    stopConversation()
    setTranscript('')
    setReply('')
    setError('')
    setHistory([])
    try {
      sessionStorage.removeItem(HISTORY_KEY)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    return () => {
      activeRef.current = false
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current)
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [])

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#d4af37]/70">MODULE 6 OF 7</p>
          <h2 className="nx-gradient-text font-display mt-1 text-3xl font-black">
            ZERO APP
          </h2>
          <p className="mt-1 text-sm text-[#e6dcc5]/70">
            Continuous multi-language voice conversation with spoken replies and task automation.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← BACK TO HOME
        </button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />

        <div className="relative mb-4 flex flex-wrap items-center justify-end gap-3">
          <select
            value={langCode}
            onChange={(e) => {
              setLangCode(e.target.value)
              stopSpeaking()
              stopListening()
            }}
            className="nx-input w-auto [color-scheme:dark]"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setVoiceOn((v) => {
                if (v) stopSpeaking()
                return !v
              })
            }}
            className={
              'border px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider transition ' +
              (voiceOn
                ? 'border-[#d4af37]/50 bg-[#d4af37]/15 text-[#fff3c4]'
                : 'border-white/10 bg-white/5 text-[#e6dcc5]/50')
            }
          >
            {voiceOn ? 'Voice ON' : 'Voice OFF'}
          </button>

          {speaking && (
            <button
              onClick={stopSpeaking}
              className="border border-rose-400/40 bg-rose-500/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-300 transition hover:bg-rose-500/20"
            >
              Stop speaking
            </button>
          )}
        </div>

        {voiceName !== '' && (
          <p className="relative mb-4 text-[10px] tracking-wider text-[#d4af37]/55">
            Voice engine: {voiceName}
          </p>
        )}

        {!supported && (
          <p className="relative border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-2 text-sm text-[#f5e6c8]">
            Voice recognition is not supported in this browser. Please use Chrome
            or Edge.
          </p>
        )}

        {supported && (
          <div className="relative flex flex-col items-center py-8">
            <button
              onClick={toggleConversation}
              disabled={waiting}
              className={
                'relative flex h-32 w-32 items-center justify-center rounded-full transition-all duration-300 disabled:opacity-50 ' +
                (conversationActive
                  ? 'bg-gradient-to-br from-rose-500 to-rose-700 shadow-[0_0_60px_rgba(244,63,94,0.7)]'
                  : 'bg-gradient-to-br from-[#f5e6c8] via-[#d4af37] to-[#8a6505] shadow-[0_0_40px_rgba(212,175,55,0.6)] hover:shadow-[0_0_60px_rgba(212,175,55,0.85)]')
              }
            >
              {listening && (
                <>
                  <span className="absolute inset-0 animate-ping rounded-full bg-rose-500/40" />
                  <span className="absolute -inset-2 animate-pulse rounded-full border border-rose-400/40" />
                </>
              )}
              <span className="text-5xl text-[#070604]">
                {listening ? '⏹' : waiting ? '⏳' : speaking ? '🔊' : '🎙️'}
              </span>
            </button>

            <p className="mt-6 text-sm text-[#e6dcc5]/80">
              {listening
                ? 'Listening... speak now (auto-stops when you finish)'
                : waiting
                  ? 'Thinking...'
                  : speaking
                    ? 'Speaking reply...'
                    : conversationActive
                      ? 'Waiting for AI to finish...'
                      : 'Tap the mic to start'}
            </p>

            {conversationActive && (
              <button
                onClick={stopConversation}
                className="mt-3 border border-rose-400/40 bg-rose-500/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-300 transition hover:bg-rose-500/20"
              >
                Stop conversation
              </button>
            )}

            {transcript !== '' && (
              <div className="mt-4 w-full max-w-lg border border-[#d4af37]/30 bg-[#d4af37]/10 px-4 py-3">
                <p className="text-xs tracking-widest text-[#d4af37]/70">YOU SAID</p>
                <p className="mt-1 text-sm text-white">{transcript}</p>
              </div>
            )}

            {waiting && (
              <div className="mt-4 w-full max-w-lg space-y-2">
                <div className="h-3 w-3/4 animate-pulse rounded bg-white/10" />
                <div className="h-3 w-full animate-pulse rounded bg-white/10" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-white/10" />
              </div>
            )}

            {reply !== '' && !waiting && (
              <div className="mt-4 w-full max-w-lg border border-white/10 bg-white/[0.04] px-4 py-3">
                <p className="text-xs tracking-widest text-[#d4af37]/70">
                  ZERO APP REPLIED
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#f5efe2]">
                  {reply}
                </p>
              </div>
            )}

            {error !== '' && (
              <p className="mt-4 border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                {error}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="nx-panel">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="nx-label">Type a command instead</h3>
          <button
            onClick={resetConversation}
            className="border border-white/10 px-3 py-1.5 text-xs text-[#e6dcc5]/70 transition hover:bg-white/10 hover:text-white"
          >
            Reset conversation
          </button>
        </div>
        <div className="flex gap-2">
          <input
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const value = (e.target as HTMLInputElement).value
                if (value.trim() !== '') {
                  setTranscript(value)
                  runCommand(value)
                  ;(e.target as HTMLInputElement).value = ''
                }
              }
            }}
            placeholder="e.g. Add a task: Study DBMS tonight"
            className="nx-input min-w-0 flex-1"
          />
        </div>
      </div>

      {history.length > 0 && (
        <div className="nx-panel">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="nx-label">Voice History</h3>
            <button
              onClick={() => setHistory([])}
              className="border border-white/10 px-3 py-1.5 text-xs text-[#e6dcc5]/70 transition hover:bg-white/10 hover:text-white"
            >
              Clear history
            </button>
          </div>

          <ul className="space-y-3">
            {history.map((h) => (
              <li key={h.id} className="border border-white/5 bg-white/[0.03] p-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[#d4af37]">"{h.command}"</p>
                  <span className="text-[10px] text-[#e6dcc5]/50">{h.time}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-xs text-[#e6dcc5]/80">
                  {h.result}
                </p>
                <button
                  onClick={() => speak(h.result)}
                  className="mt-2 border border-[#d4af37]/30 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#d4af37] transition hover:bg-[#d4af37]/15"
                >
                  Replay
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default ZeroAppPage