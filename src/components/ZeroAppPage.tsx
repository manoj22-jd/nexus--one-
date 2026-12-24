import { useEffect, useRef, useState } from 'react'

const API_URL = 'http://127.0.0.1:8000/api/v1/ai/chat'

type Action = {
  id: number
  time: string
  command: string
  result: string
}

type ZeroAppPageProps = {
  onBack: () => void
}

function ZeroAppPage({ onBack }: ZeroAppPageProps) {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [reply, setReply] = useState('')
  const [waiting, setWaiting] = useState(false)
  const [history, setHistory] = useState<Action[]>([])
  const [error, setError] = useState('')
  const [supported, setSupported] = useState(true)
  const [voiceOn, setVoiceOn] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const recognitionRef = useRef<any>(null)

  // ---- Text-to-speech helper ----
  function speak(text: string) {
    if (!voiceOn) return
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

    // stop anything currently speaking
    window.speechSynthesis.cancel()

    const clean = text
      .replace(/[*_#`>]/g, '') // strip markdown symbols
      .replace(/\s+/g, ' ')
      .trim()
    if (clean === '') return

    const utterance = new SpeechSynthesisUtterance(clean)
    utterance.lang = 'en-IN'
    utterance.rate = 1
    utterance.pitch = 1

    // Prefer an Indian English voice if available
    const voices = window.speechSynthesis.getVoices()
    const preferred =
      voices.find((v) => v.lang === 'en-IN') ||
      voices.find((v) => v.lang.startsWith('en'))
    if (preferred) utterance.voice = preferred

    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)

    window.speechSynthesis.speak(utterance)
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setSpeaking(false)
  }

  // ---- Speech recognition setup ----
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      setSupported(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript
      setTranscript(text)
      setListening(false)
      runCommand(text)
    }

    recognition.onerror = (event: any) => {
      setListening(false)
      if (event.error === 'not-allowed') {
        setError(
          'Microphone permission was denied. Allow it in the browser and try again.'
        )
      } else if (event.error === 'no-speech') {
        setError('No speech detected. Please try again.')
      } else {
        setError('Voice recognition error: ' + event.error)
      }
    }

    recognition.onend = () => {
      setListening(false)
    }

    recognitionRef.current = recognition

    // Voices may load asynchronously
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices()
    }
  }, [])

  function startListening() {
    setError('')
    setReply('')
    setTranscript('')
    stopSpeaking()
    if (!recognitionRef.current) {
      setError('Speech recognition is not supported in this browser.')
      return
    }
    try {
      recognitionRef.current.start()
      setListening(true)
    } catch {
      setListening(false)
    }
  }

  function stopListening() {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setListening(false)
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
      setReply(data.reply)
      setHistory((old) => [
        { id: Date.now(), time: now, command: clean, result: data.reply },
        ...old,
      ])
      speak(data.reply) // <-- speak the reply out loud
    } catch {
      const message =
        'Could not reach the backend. Is it running on port 8000?'
      setError(message)
      setHistory((old) => [
        { id: Date.now(), time: now, command: clean, result: message },
        ...old,
      ])
      speak(message)
    } finally {
      setWaiting(false)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-cyan-300/70">
            MODULE 6 OF 7
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            ZERO APP
          </h2>
          <p className="mt-1 text-sm text-purple-200/70">
            Voice commands and safe automation. Speak — ZERO APP listens, thinks
            and replies out loud.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← Back to Home
        </button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />

        {/* Voice toggle */}
        <div className="relative mb-4 flex items-center justify-end gap-3">
          <button
            onClick={() => {
              setVoiceOn((v) => {
                if (v) stopSpeaking()
                return !v
              })
            }}
            className={
              'rounded-full border px-4 py-1.5 text-xs font-semibold transition ' +
              (voiceOn
                ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-200'
                : 'border-white/10 bg-white/5 text-purple-200/70')
            }
          >
            {voiceOn ? '🔊 Voice ON' : '🔇 Voice OFF'}
          </button>

          {speaking && (
            <button
              onClick={stopSpeaking}
              className="rounded-full border border-rose-400/40 bg-rose-500/10 px-4 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
            >
              ⏹ Stop speaking
            </button>
          )}
        </div>

        {!supported && (
          <p className="relative rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
            Voice recognition is not supported in this browser. Please use
            Chrome or Edge. Replies will still be spoken if your browser
            supports speech synthesis.
          </p>
        )}

        {supported && (
          <div className="relative flex flex-col items-center py-8">
            <button
              onClick={listening ? stopListening : startListening}
              disabled={waiting}
              className={
                'relative flex h-32 w-32 items-center justify-center rounded-full transition-all duration-300 disabled:opacity-50 ' +
                (listening
                  ? 'bg-gradient-to-br from-rose-500 to-rose-700 shadow-[0_0_60px_rgba(244,63,94,0.7)]'
                  : 'bg-gradient-to-br from-violet-600 to-fuchsia-600 shadow-[0_0_40px_rgba(168,85,247,0.6)] hover:shadow-[0_0_60px_rgba(168,85,247,0.8)]')
              }
            >
              {listening && (
                <>
                  <span className="absolute inset-0 animate-ping rounded-full bg-rose-500/40" />
                  <span className="absolute -inset-2 animate-pulse rounded-full border border-rose-400/40" />
                </>
              )}
              <span className="text-5xl">{listening ? '⏹' : '🎙️'}</span>
            </button>

            <p className="mt-6 text-sm text-purple-200/80">
              {listening
                ? 'Listening... speak your command'
                : waiting
                  ? 'Thinking...'
                  : speaking
                    ? 'Speaking reply...'
                    : 'Tap the mic to speak'}
            </p>

            {transcript !== '' && (
              <div className="mt-4 w-full max-w-lg rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-3">
                <p className="text-xs tracking-widest text-cyan-300/70">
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
              <div className="mt-4 w-full max-w-lg rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <p className="text-xs tracking-widest text-purple-300/70">
                  ZERO APP REPLIED
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-purple-50">
                  {reply}
                </p>
              </div>
            )}

            {error !== '' && (
              <p className="mt-4 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                {error}
              </p>
            )}
          </div>
        )}
      </div>

      {/* manual text fallback */}
      <div className="nx-panel">
        <h3 className="nx-label mb-3">Type a command instead</h3>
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

      {/* history */}
      {history.length > 0 && (
        <div className="nx-panel">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="nx-label">Voice History</h3>
            <button
              onClick={() => setHistory([])}
              className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-purple-200/70 transition hover:bg-white/10 hover:text-white"
            >
              Clear history
            </button>
          </div>

          <ul className="space-y-3">
            {history.map((h) => (
              <li
                key={h.id}
                className="rounded-xl border border-white/5 bg-white/[0.03] p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-cyan-200">
                    🎙️ "{h.command}"
                  </p>
                  <span className="text-xs text-purple-200/50">{h.time}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-purple-100/80">
                  {h.result}
                </p>
                <button
                  onClick={() => speak(h.result)}
                  className="mt-2 rounded-full border border-violet-400/30 bg-white/5 px-3 py-1 text-xs text-violet-100 transition hover:bg-violet-600/40"
                >
                  🔊 Replay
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