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

  const inputStyle =
    'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60'

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070312] p-4 text-white">
      <div className="w-full max-w-sm rounded-3xl border border-purple-400/20 bg-white/5 p-8 backdrop-blur-xl">
        <h1 className="text-2xl font-bold text-purple-300">NEXUS ONE</h1>
        <p className="mb-6 text-sm text-purple-200/60">
          {mode === 'signin' ? 'Sign in to your account' : 'Create your account'}
        </p>

        <div className="space-y-3">
          {mode === 'signup' && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              className={inputStyle}
            />
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            autoComplete="email"
            className={inputStyle}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit()
            }}
            placeholder={mode === 'signup' ? 'Password (at least 8 characters)' : 'Password'}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            className={inputStyle}
          />
        </div>

        {message !== '' && (
          <p className="mt-3 text-sm text-red-300">{message}</p>
        )}

        <button
          onClick={submit}
          disabled={loading}
          className="mt-5 w-full rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500 disabled:opacity-50"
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
          className="mt-4 w-full text-center text-sm text-purple-200/70 hover:text-white"
        >
          {mode === 'signin'
            ? "Don't have an account? Create one"
            : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  )
}

export default AuthScreen