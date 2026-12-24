import { useEffect, useRef, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const API_URL = `${API_BASE}/api/v1/ai/chat`

type Action = {
  id: number
  time: string
  command: string
  result: string
}

const LANGUAGES = [
  { code: 'en-IN', label: 'English (India)', prompt: 'English' },
  { code: 'en-US', label: 'English (US)', prompt: 'English' },
  { code: 'hi-IN', label: 'हिन्दी (Hindi)', prompt: 'Hindi' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ (Kannada)', prompt: 'Kannada' },
  { code: 'mr-IN', label: 'मराठी (Marathi)', prompt: 'Marathi' },
  { code: 'es-ES', label: 'Español (Spanish)', prompt: 'Spanish' },
  { code: 'fr-FR', label: 'Français (French)', prompt: 'French' },
  { code: 'de-DE', label: 'Deutsch (German)', prompt: 'German' },
  { code: 'ja-JP', label: '日本語 (Japanese)', prompt: 'Japanese' },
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
  const [langCode, setLangCode] = useState(() => {
    try {
      return sessionStorage.getItem(LANG_KEY) || 'en-IN'
    } catch {
      return 'en-IN'
    }
  })

  const recognitionRef = useRef<any>(null)
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])
  const keepListeningRef = useRef(false)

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
      if ((current + ' ' + s).trim().length > 180) {
        if (current) chunks.push(current.trim())
        current = s
      } else {
        current = (current + ' ' + s).trim()
      }
    }
    if (current) chunks.push(current.trim())
    return chunks
  }

  function speak(text: string) {
    if (!voiceOn) return
    if (!('speechSynthesis' in window)) return

    window.speechSynthesis.cancel()
    setSpeaking(true)

    const cleaned = cleanForSpeech(text)
    if (cleaned === '') {
      setSpeaking(false)
      return
    }

    const chunks = splitIntoSentences(cleaned)
    const voice = pickVoiceFor(langCode)

    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk)
      utterance.lang = voice?.lang || langCode
      if (voice) utterance.voice = voice
      utterance.rate = 0.95
      utterance.pitch = 1.0
      utterance.volume = 1.0

      if (index === 0) utterance.onstart = () => setSpeaking(true)
      if (index === chunks.length - 1) {
        utterance.onend = () => {
          setSpeaking(false)
          if (keepListeningRef.current) {
            setTimeout(() => {
              if (keepListeningRef.current) startListening()
            }, 300)
          }
        }
        utterance.onerror = () => setSpeaking(false)
      }

      window.speechSynthesis.speak(utterance)
    })
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false)
  }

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
        setError('Microphone permission was denied. Allow it in the browser and try again.')
        keepListeningRef.current = false
      } else if (event.error === 'no-speech') {
        if (keepListeningRef.current) {
          setTimeout(() => {
            if (keepListeningRef.current) startListening()
          }, 500)
        }
      } else {
        setError('Voice recognition error: ' + event.error)
      }
    }

    recognition.onend = () => {
      setListening(false)
      if (keepListeningRef.current && !waiting) {
        setTimeout(() => {
          if (keepListeningRef.current) startListening()
        }, 400)
      }
    }

    recognitionRef.current = recognition
  }, [langCode, waiting])

  function startListening() {
    setError('')
    setTranscript('')
    if (!recognitionRef.current) {
      setError('Speech recognition is not supported in this browser.')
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
    keepListeningRef.current = false
    if (recognitionRef.current) recognitionRef.current.stop()
    setListening(false)
  }

  function toggleConversation() {
    if (listening || keepListeningRef.current) {
      stopListening()
    } else {
      keepListeningRef.current = true
      startListening()
    }
  }

  async function runCommand(text: string) {
    const clean = text.trim()
    if (clean === '') return

    setWaiting(true)
    setError('')
    stopSpeaking()

    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })

    const langObj = LANGUAGES.find((l) => l.code === langCode)
    const prompt =
      `Reply ONLY in ${langObj?.prompt || 'English'}.\n` +
      `User command: ${clean}`

    try {
      const token = sessionStorage.getItem('nexus-one-token')

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: JSON.stringify({ message: prompt }),
      })

      if (!response.ok) {
        throw new Error('Backend returned ' + response.status)
      }

      const data = await response.json()
      setReply(data.reply)
      setHistory((old) => [
        { id: Date.now(), time: now, command: clean, result: data.reply },
        ...old,
      ])
      speak(data.reply)
    } catch {
      const message = 'Could not reach the backend. Is it running on port 8000?'
      setError(message)
      setHistory((old) => [
        { id: Date.now(), time: now, command: clean, result: message },
        ...old,
      ])
      speak(message)
    } finally {
      setWaiting(false)
      if (keepListeningRef.current) {
        setTimeout(() => {
          if (keepListeningRef.current) startListening()
        }, 600)
      }
    }
  }

  function resetConversation() {
    stopListening()
    stopSpeaking()
    setTranscript('')
    setReply('')
    setError('')
    setHistory([])
    keepListeningRef.current = false
    try {
      sessionStorage.removeItem(HISTORY_KEY)
    } catch {
      // ignore
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#00f5d4]/70">
            MODULE 6 OF 7
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            ZERO APP
          </h2>
          <p className="mt-1 text-sm text-teal-200/70">
            Continuous multi-language voice conversation with spoken replies.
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
                ? 'border-[#00f5d4]/40 bg-[#00f5d4]/10 text-[#00f5d4]'
                : 'border-white/10 bg-white/5 text-teal-200/50')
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
          <p className="relative mb-4 text-[10px] tracking-wider text-teal-200/50">
            Voice engine: {voiceName}
          </p>
        )}

        {!supported && (
          <p className="relative border border-[#ffb703]/30 bg-[#ffb703]/10 px-3 py-2 text-sm text-[#ffb703]">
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
                (listening || keepListeningRef.current
                  ? 'bg-gradient-to-br from-rose-500 to-rose-700 shadow-[0_0_60px_rgba(244,63,94,0.7)]'
                  : 'bg-gradient-to-br from-[#00f5d4] to-[#ffb703] shadow-[0_0_40px_rgba(0,245,212,0.6)] hover:shadow-[0_0_60px_rgba(0,245,212,0.8)]')
              }
            >
              {(listening || keepListeningRef.current) && (
                <>
                  <span className="absolute inset-0 animate-ping rounded-full bg-rose-500/40" />
                  <span className="absolute -inset-2 animate-pulse rounded-full border border-rose-400/40" />
                </>
              )}
              <span className="text-5xl">
                {listening ? '⏹' : waiting ? '⏳' : '🎙️'}
              </span>
            </button>

            <p className="mt-6 text-sm text-teal-200/80">
              {listening
                ? 'Listening... speak your command'
                : waiting
                  ? 'Thinking...'
                  : speaking
                    ? 'Speaking reply...'
                    : keepListeningRef.current
                      ? 'Conversation active — continue speaking'
                      : 'Tap the mic to start continuous conversation'}
            </p>

            {transcript !== '' && (
              <div className="mt-4 w-full max-w-lg border border-[#00f5d4]/30 bg-[#00f5d4]/10 px-4 py-3">
                <p className="text-xs tracking-widest text-[#00f5d4]/70">
                  YOU SAID
                </p>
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
                <p className="text-xs tracking-widest text-teal-300/70">
                  ZERO APP REPLIED
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-teal-50">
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
            className="border border-white/10 px-3 py-1.5 text-xs text-teal-200/70 transition hover:bg-white/10 hover:text-white"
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
            placeholder="e.g. Make a study plan for my exam..."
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
              className="border border-white/10 px-3 py-1.5 text-xs text-teal-200/70 transition hover:bg-white/10 hover:text-white"
            >
              Clear history
            </button>
          </div>

          <ul className="space-y-3">
            {history.map((h) => (
              <li key={h.id} className="border border-white/5 bg-white/[0.03] p-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[#00f5d4]">
                    "{h.command}"
                  </p>
                  <span className="text-[10px] text-teal-200/50">{h.time}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-xs text-teal-100/80">
                  {h.result}
                </p>
                <button
                  onClick={() => speak(h.result)}
                  className="mt-2 border border-[#00f5d4]/30 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#00f5d4] transition hover:bg-[#00f5d4]/15"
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