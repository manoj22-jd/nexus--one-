import { useEffect, useRef, useState } from 'react'
import DocumentPanel from './DocumentPanel'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const API_URL = `${API_BASE}/api/v1/vision/analyze`

type SeeAiPageProps = {
  onBack: () => void
}

function SeeAiPage({ onBack }: SeeAiPageProps) {
  const [imagePreview, setImagePreview] = useState('')
  const [imageBase64, setImageBase64] = useState('')
  const [mimeType, setMimeType] = useState('image/png')
  const [fileName, setFileName] = useState('')
  const [question, setQuestion] = useState('Describe this image in detail.')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [voiceOn, setVoiceOn] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [voiceName, setVoiceName] = useState('')
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])
  const speechRun = useRef(0)
  const requestRun = useRef(0)

  // ---- Load voices ----
  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    function loadVoices() {
      const voices = window.speechSynthesis.getVoices()
      voicesRef.current = voices
      const v = pickVoice()
      if (v) setVoiceName(v.name + ' (' + v.lang + ')')
    }
    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices
  }, [])

  function pickVoice(): SpeechSynthesisVoice | undefined {
    const voices = voicesRef.current.length
      ? voicesRef.current
      : window.speechSynthesis.getVoices()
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
      .trim()
  }

  function speak(text: string) {
    if (!voiceOn) return
    if (!('speechSynthesis' in window)) return

    window.speechSynthesis.cancel()
    const run = ++speechRun.current
    setSpeaking(true)

    const cleaned = cleanForSpeech(text)
    if (cleaned === '') {
      setSpeaking(false)
      return
    }

    const sentences = cleaned.split(/(?<=[.!?])\s+/)
    const chunks: string[] = []
    let current = ''
    for (const s of sentences) {
      if ((current + ' ' + s).trim().length > 180) {
        if (current) chunks.push(current.trim())
        current = s
      } else {
        current = (current + ' ' + s).trim()
      }
    }
    if (current) chunks.push(current.trim())

    const voice = pickVoice()
    let i = 0

    function next() {
      if (run !== speechRun.current) return
      if (i >= chunks.length) {
        setSpeaking(false)
        return
      }
      const u = new SpeechSynthesisUtterance(chunks[i])
      u.lang = voice?.lang || 'en-IN'
      if (voice) u.voice = voice
      u.rate = 0.95
      u.onend = () => {
        i++
        next()
      }
      u.onerror = () => {
        i++
        next()
      }
      window.speechSynthesis.speak(u)
    }

    next()
  }

  function stopSpeaking() {
    speechRun.current++
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  function handleFile(file: File | null) {
    setError('')
    setAnswer('')
    if (file === null) return
    requestRun.current++
    setLoading(false)
    setImageBase64('')
    setImagePreview('')
    stopSpeaking()
    if (!file.type.startsWith('image/')) {
      setError('Please pick an image file (PNG, JPG, WebP, etc.).')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Image is too large. Maximum size is 8 MB.')
      return
    }
    setFileName(file.name)
    setMimeType(file.type || 'image/png')

    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      setImagePreview(result)
      const base64 = result.split(',')[1] || ''
      setImageBase64(base64)
    }
    reader.onerror = () => setError('Could not read the file.')
    reader.readAsDataURL(file)
  }

  function clearImage() {
    requestRun.current++
    setLoading(false)
    setImagePreview('')
    setImageBase64('')
    setFileName('')
    setAnswer('')
    setError('')
    stopSpeaking()
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function analyze() {
    if (imageBase64 === '' || loading) {
      if (imageBase64 === '') setError('Please choose an image first.')
      return
    }
    setError('')
    setAnswer('')
    setLoading(true)
    stopSpeaking()
    const request = ++requestRun.current

    try {
      const token = sessionStorage.getItem('nexus-one-token')
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: JSON.stringify({
          image_base64: imageBase64,
          mime_type: mimeType,
          question: question.trim() || 'Describe this image in detail.',
        }),
      })
      const data = await response.json().catch(() => null)
      if (request !== requestRun.current) return
      if (!response.ok) {
        setError(data?.detail || 'Request failed (' + response.status + ')')
        return
      }
      setAnswer(data.answer)
      speak(data.answer)
    } catch {
      if (request !== requestRun.current) return
      setError('Could not reach the backend. Is it running on port 8000?')
    } finally {
      if (request === requestRun.current) setLoading(false)
    }
  }

  useEffect(() => {
    return () => {
      speechRun.current++
      requestRun.current++
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [])

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#d4af37]/70">MODULE 4 OF 7</p>
          <h2 className="nx-gradient-text font-display mt-1 text-3xl font-black">SEE AI</h2>
          <p className="mt-1 text-sm text-[#e6dcc5]/70">
            Understand images, documents and charts — with spoken replies.
          </p>
        </div>
        <button onClick={onBack} className="nx-btn">
          ← BACK TO HOME
        </button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />

        <div className="relative mb-4 flex flex-wrap items-center justify-end gap-3">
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
            {voiceOn ? '🔊 Voice ON' : '🔇 Voice OFF'}
          </button>
          {speaking && (
            <button
              onClick={stopSpeaking}
              className="border border-rose-400/40 bg-rose-500/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-300 hover:bg-rose-500/20"
            >
              ⏹ Stop speaking
            </button>
          )}
        </div>

        {voiceName !== '' && (
          <p className="relative mb-4 text-[10px] tracking-wider text-[#d4af37]/55">
            Voice engine: {voiceName}
          </p>
        )}

        <h3 className="nx-label relative mb-4">Upload an image</h3>

        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files?.[0] || null)}
              className="hidden"
            />

            {imagePreview === '' ? (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex h-64 w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-[#d4af37]/35 bg-white/[0.02] text-[#e6dcc5]/70 hover:border-[#d4af37]/70 hover:bg-[#d4af37]/5"
              >
                <span className="text-4xl">🖼️</span>
                <span className="text-sm font-medium text-[#f5e6c8]">
                  Click to choose an image
                </span>
                <span className="text-xs text-[#d4af37]/50">PNG, JPG, WebP — up to 8 MB</span>
              </button>
            ) : (
              <div className="relative overflow-hidden border border-white/10 bg-black/40">
                <img
                  src={imagePreview}
                  alt="preview"
                  className="max-h-64 w-full object-contain"
                />
                <div className="absolute left-2 top-2 bg-black/70 px-2 py-1 text-xs text-white">
                  {fileName}
                </div>
                <button
                  onClick={clearImage}
                  className="absolute right-2 top-2 bg-rose-600/80 px-2 py-1 text-xs text-white hover:bg-rose-500"
                >
                  Remove
                </button>
              </div>
            )}

            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 w-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-[#e6dcc5] hover:bg-white/10"
            >
              {imagePreview === '' ? 'Choose file' : 'Change image'}
            </button>
          </div>

          <div className="flex flex-col">
            <label className="mb-2 text-xs tracking-widest text-[#d4af37]/70">
              ASK A QUESTION
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Read the text in this image, explain this chart, describe this photo..."
              rows={4}
              className="nx-input resize-none"
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {[
                'Describe this image in detail.',
                'Read the text in this image.',
                'Explain what this chart shows.',
                'Is there anything unusual in this image?',
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => setQuestion(q)}
                  disabled={loading}
                  className="border border-[#d4af37]/25 bg-white/5 px-3 py-1 text-xs text-[#e6c15c] hover:bg-[#d4af37]/15 disabled:opacity-40"
                >
                  {q}
                </button>
              ))}
            </div>

            <button
              onClick={analyze}
              disabled={loading || imageBase64 === ''}
              className="nx-btn-solid mt-4"
            >
              {loading ? 'Analyzing...' : 'Analyze with AI'}
            </button>

            {error !== '' && (
              <p className="mt-3 border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                {error}
              </p>
            )}
          </div>
        </div>

        {loading && (
          <div className="relative mt-6 space-y-2">
            <div className="h-3 w-3/4 animate-pulse rounded bg-white/10" />
            <div className="h-3 w-full animate-pulse rounded bg-white/10" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-white/10" />
          </div>
        )}

        {answer !== '' && (
          <div className="relative mt-6 border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs tracking-widest text-[#d4af37]/70">AI ANSWER</p>
              <button
                onClick={() => speak(answer)}
                className="border border-[#d4af37]/30 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#d4af37] hover:bg-[#d4af37]/15"
              >
                🔊 Replay
              </button>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#f5efe2]">
              {answer}
            </p>
          </div>
        )}
      </div>

      <DocumentPanel />
    </section>
  )
}

export default SeeAiPage