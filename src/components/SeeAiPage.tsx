import { useRef, useState } from 'react'

const API_URL = 'http://127.0.0.1:8000/api/v1/vision/analyze'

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
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  function handleFile(file: File | null) {
    setError('')
    setAnswer('')

    if (file === null) return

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
    reader.onerror = () => {
      setError('Could not read the file.')
    }
    reader.readAsDataURL(file)
  }

  function clearImage() {
    setImagePreview('')
    setImageBase64('')
    setFileName('')
    setAnswer('')
    setError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function analyze() {
    if (imageBase64 === '' || loading) {
      if (imageBase64 === '') setError('Please choose an image first.')
      return
    }

    setError('')
    setAnswer('')
    setLoading(true)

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
      if (!response.ok) {
        const detail =
          data && typeof data.detail === 'string'
            ? data.detail
            : 'Request failed (' + response.status + ')'
        setError(detail)
        return
      }

      setAnswer(data.answer)
    } catch {
      setError('Could not reach the backend. Is it running on port 8000?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-cyan-300/70">
            MODULE 4 OF 7
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            SEE AI
          </h2>
          <p className="mt-1 text-sm text-purple-200/70">
            Understand images, documents and charts with Gemini vision.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← Back to Home
        </button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />

        <h3 className="nx-label relative mb-4">Upload an image</h3>

        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* left: upload + preview */}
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
                className="flex h-64 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-violet-400/40 bg-white/[0.02] text-purple-200/70 transition hover:border-violet-400/70 hover:bg-white/[0.05]"
              >
                <span className="text-4xl">🖼️</span>
                <span className="text-sm font-medium text-purple-100">
                  Click to choose an image
                </span>
                <span className="text-xs text-purple-300/50">
                  PNG, JPG, WebP — up to 8 MB
                </span>
              </button>
            ) : (
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                <img
                  src={imagePreview}
                  alt="preview"
                  className="max-h-64 w-full object-contain"
                />
                <div className="absolute left-2 top-2 rounded-lg bg-black/70 px-2 py-1 text-xs text-white backdrop-blur">
                  {fileName}
                </div>
                <button
                  onClick={clearImage}
                  className="absolute right-2 top-2 rounded-lg bg-rose-600/80 px-2 py-1 text-xs text-white backdrop-blur transition hover:bg-rose-500"
                >
                  Remove
                </button>
              </div>
            )}

            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-purple-100 transition hover:bg-white/10"
            >
              {imagePreview === '' ? 'Choose file' : 'Change image'}
            </button>
          </div>

          {/* right: question + button */}
          <div className="flex flex-col">
            <label className="mb-2 text-xs tracking-widest text-purple-300/70">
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
                  className="rounded-full border border-violet-400/30 bg-white/5 px-3 py-1 text-xs text-violet-100 transition hover:bg-violet-600/40 disabled:opacity-40"
                >
                  {q}
                </button>
              ))}
            </div>

            <button
              onClick={analyze}
              disabled={loading || imageBase64 === ''}
              className="nx-btn mt-4"
            >
              {loading ? 'Analyzing...' : 'Analyze with AI'}
            </button>

            {error !== '' && (
              <p className="mt-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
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
          <div className="relative mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="mb-2 text-xs tracking-widest text-cyan-300/70">
              AI ANSWER
            </p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-purple-50">
              {answer}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export default SeeAiPage