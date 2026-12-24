import { useState } from 'react'

export type User = {
  id: number
  email: string
  name: string
}

const BASE_URL = 'http://127.0.0.1:8000/api/v1/auth'

type AuthScreenProps = {
  onSignedIn: (user: User, token: string) => void
}

function readError(body: any, status: number): string {
  if (body && typeof body.detail === 'string') return body.detail
  if (status === 422) return 'Please check your details. The password needs at least 8 characters.'
  return 'Something went wrong (code ' + status + ').'
}

function AuthScreen({ onSignedIn }: AuthScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function post(path: string, payload: object) {
    const response = await fetch(BASE_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    let body: any = null
    try {
      body = await response.json()
    } catch {
      // no readable body
    }
    return { ok: response.ok, status: response.status, body }
  }

  async function submit() {
    if (loading) return
    setMessage('')

    if (email.trim() === '' || password === '') {
      setMessage('Please enter your email and password.')
      return
    }
    if (mode === 'signup' && name.trim() === '') {
      setMessage('Please enter your name.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'signup') {
        const created = await post('/register', {
          email: email.trim(),
          name: name.trim(),
          password,
        })
        if (!created.ok) {
          setMessage(readError(created.body, created.status))
          setLoading(false)
          return
        }
      }

      const login = await post('/login', { email: email.trim(), password })
      if (!login.ok) {
        setMessage(readError(login.body, login.status))
        setLoading(false)
        return
      }

      onSignedIn(login.body.user, login.body.access_token)
    } catch {
      setMessage(
        'I cannot reach the backend. Check that the backend server is running.'
      )
    }
    setLoading(false)
  }

  const field =
    'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-purple-200/30 outline-none transition-all duration-200 focus:border-purple-400/60 focus:bg-white/[0.07] focus:shadow-[0_0_0_4px_rgba(168,85,247,0.12)]'

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070312] p-4 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-purple-700/25 blur-[130px]" />
        <div className="absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-fuchsia-700/20 blur-[130px]" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
      </div>

      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] shadow-[0_30px_120px_-30px_rgba(168,85,247,0.5)] backdrop-blur-2xl md:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden p-10 md:flex">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-700/40 via-fuchsia-700/20 to-indigo-700/30" />
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-purple-400/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl" />

          <div className="relative">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-indigo-500 text-xl font-black shadow-[0_0_30px_rgba(168,85,247,0.6)]">
              N
            </div>
            <h1 className="bg-gradient-to-r from-white to-purple-200 bg-clip-text text-3xl font-black tracking-tight text-transparent">
              NEXUS ONE
            </h1>
            <p className="mt-1 text-xs tracking-[0.25em] text-purple-200/60">
              UNIVERSAL AI ECOSYSTEM
            </p>
          </div>

          <div className="relative space-y-4">
            <p className="text-sm leading-relaxed text-purple-100/80">
              One private workspace for your tasks, notes, study plans, quizzes
              and an AI assistant — all in your browser, all under your control.
            </p>
            <div className="flex flex-wrap gap-2">
              {['7 Modules', 'Local AI', 'Private by default'].map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-purple-100/80 backdrop-blur"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="relative p-8 sm:p-10">
          <h2 className="text-2xl font-bold text-white">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="mb-6 mt-1 text-sm text-purple-200/60">
            {mode === 'signin'
              ? 'Sign in to continue to your dashboard.'
              : 'It takes less than a minute.'}
          </p>

          <div className="space-y-3">
            {mode === 'signup' && (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
                className={field}
              />
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              autoComplete="email"
              className={field}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit()
              }}
              placeholder={
                mode === 'signup'
                  ? 'Password (at least 8 characters)'
                  : 'Password'
              }
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              className={field}
            />
          </div>

          {message !== '' && (
            <p className="mt-3 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {message}
            </p>
          )}

          <button
            onClick={submit}
            disabled={loading}
            className="mt-5 w-full rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_30px_-8px_rgba(168,85,247,0.8)] transition-all duration-200 hover:from-purple-500 hover:to-fuchsia-500 active:scale-[0.98] disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : mode === 'signin'
                ? 'Sign in'
                : 'Create account'}
          </button>

          <button
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin')
              setMessage('')
            }}
            className="mt-4 w-full text-center text-sm text-purple-200/70 transition hover:text-white"
          >
            {mode === 'signin'
              ? "Don't have an account? Create one"
              : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AuthScreen