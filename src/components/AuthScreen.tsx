import { useState, type ReactNode } from 'react'

export type User = {
  id: number
  email: string | null
  name: string
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const BASE_URL = `${API_BASE}/api/v1/auth`
const REMEMBER_KEY = 'nexus-one-remember'

function readRemembered() {
  try {
    return localStorage.getItem(REMEMBER_KEY) || ''
  } catch {
    return ''
  }
}

async function post(path: string, payload: object) {
  try {
    const response = await fetch(BASE_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const body: any = await response.json().catch(() => null)
    if (body?.detail && typeof body.detail !== 'string') {
      body.detail = 'Please check the details you entered.'
    }
    return { ok: response.ok, status: response.status, body }
  } catch {
    return { ok: false, status: 0, body: { detail: 'Cannot reach the server. Try again.' } as any }
  }
}

const field =
  'w-full rounded-lg border border-white/10 bg-[#121212] px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#1ED760] focus:shadow-[0_0_0_3px_rgba(30,215,96,0.15)]'
const primary =
  'mt-6 w-full rounded-lg bg-[#1ED760] py-3.5 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-50'
const link = 'font-semibold text-[#1ED760] hover:underline'
const quiet = 'mt-3 w-full text-center text-sm text-white/50 hover:text-white'

// Shared background and card. A <form> makes the Enter key work on every screen.
function Shell({ onSubmit, children }: { onSubmit: () => void; children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] p-4">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[340px] w-[700px] -translate-x-1/2 rounded-full bg-[#1ED760]/20 blur-[130px]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-64 justify-center gap-1 opacity-40">
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            className="h-full w-[2px] bg-gradient-to-b from-transparent via-[#1ED760]/50 to-transparent"
            style={{ opacity: 0.2 + (i % 3) * 0.2 }}
          />
        ))}
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
        className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0B0B0B] p-8 shadow-2xl"
      >
        {children}
      </form>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm text-white/80">
      {label} <span className="text-rose-400">*</span>
      <div className="relative mt-1.5">{children}</div>
    </label>
  )
}

type AuthScreenProps = {
  onSignedIn: (user: User, token: string) => void
}

type Flow = 'signin' | 'signup' | 'forgot'

function AuthScreen({ onSignedIn }: AuthScreenProps) {
  const [mode, setMode] = useState<Flow>('signin')
  const [step, setStep] = useState<'form' | 'otp' | 'reset' | 'done'>('form')
  const [name, setName] = useState('')
  const [identifier, setIdentifier] = useState(readRemembered)
  const [password, setPassword] = useState('')
  const [dob, setDob] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [remember, setRemember] = useState(() => readRemembered() !== '')
  const [showPassword, setShowPassword] = useState(false)

  const id = identifier.trim()

  function go(nextMode: Flow) {
    setMode(nextMode)
    setStep('form')
    setOtp('')
    setPassword('')
    setNewPassword('')
    setMessage('')
  }

  // Sends a request and shows the error if it fails.
  async function send(path: string, payload: object, fallback: string) {
    setMessage('')
    setLoading(true)
    const res = await post(path, payload)
    setLoading(false)
    if (!res.ok) setMessage(res.body?.detail || fallback)
    return res
  }

  async function submitForm() {
    if (mode === 'forgot') {
      if (!id) return setMessage('Enter your email or mobile number.')
      const res = await send('/forgot-request-otp', { identifier: id }, 'Could not send reset code.')
      if (res.ok) setStep('otp')
      return
    }

    if (mode === 'signup') {
      if (!name.trim() || !id || !password || !dob) return setMessage('Please fill in all fields.')
      const res = await send(
        '/register-request-otp',
        { identifier: id, name: name.trim(), password, date_of_birth: dob },
        'Could not send OTP.',
      )
      if (res.ok) setStep('otp')
      return
    }

    if (!id || !password) return setMessage('Please enter your email/mobile and password.')
    const res = await send('/login', { identifier: id, password }, 'Sign in failed.')
    if (!res.ok) return
    try {
      if (remember) localStorage.setItem(REMEMBER_KEY, id)
      else localStorage.removeItem(REMEMBER_KEY)
    } catch {
      // storage is blocked; sign-in still works
    }
    if (res.status === 202 && res.body?.otp_required) return setStep('otp')
    onSignedIn(res.body.user, res.body.access_token)
  }

  async function submitOtp() {
    if (!otp.trim()) return setMessage('Please enter the code.')
    const path =
      mode === 'forgot' ? '/forgot-verify-otp' : mode === 'signin' ? '/login-verify-otp' : '/verify-otp'
    const res = await send(path, { identifier: id, otp: otp.trim() }, 'Verification failed.')
    if (!res.ok) return
    if (mode === 'forgot') return setStep('reset')
    onSignedIn(res.body.user, res.body.access_token)
  }

  async function submitReset() {
    if (newPassword.length < 8) return setMessage('New password must be at least 8 characters.')
    const res = await send(
      '/forgot-reset-password',
      { identifier: id, otp: otp.trim(), new_password: newPassword },
      'Could not reset password.',
    )
    if (res.ok) setStep('done')
  }

  const error = message && (
    <p role="alert" className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
      {message}
    </p>
  )

  const submit = (text: string) => (
    <button type="submit" disabled={loading} className={primary}>
      {loading ? 'Please wait...' : text}
    </button>
  )

  if (step === 'otp') {
    return (
      <Shell onSubmit={submitOtp}>
        <h2 className="text-2xl font-bold text-white">
          {mode === 'signup' ? 'Verify your account' : mode === 'signin' ? 'Two-factor verification' : 'Enter reset code'}
        </h2>
        <p className="mt-2 text-sm text-white/50">
          Code sent to <span className="text-[#1ED760]">{id}</span>
        </p>
        <input
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="000000"
          maxLength={6}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="Verification code"
          className={field + ' mt-5 text-center text-2xl tracking-[0.5em]'}
        />
        {error}
        {submit('Verify code')}
        <button type="button" onClick={() => go(mode)} className={quiet}>
          Back
        </button>
      </Shell>
    )
  }

  if (step === 'reset') {
    return (
      <Shell onSubmit={submitReset}>
        <h2 className="text-2xl font-bold text-white">New password</h2>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password (8+ characters)"
          autoComplete="new-password"
          aria-label="New password"
          className={field + ' mt-5'}
        />
        {error}
        {submit('Reset password')}
        <button type="button" onClick={() => go('signin')} className={quiet}>
          Back to sign in
        </button>
      </Shell>
    )
  }

  if (step === 'done') {
    return (
      <Shell onSubmit={() => go('signin')}>
        <h2 className="text-center text-2xl font-bold text-white">Password reset complete</h2>
        <button type="submit" className={primary}>
          Go to sign in
        </button>
      </Shell>
    )
  }

  if (mode === 'forgot') {
    return (
      <Shell onSubmit={submitForm}>
        <h2 className="text-2xl font-bold text-white">Forgot password</h2>
        <p className="mt-2 text-sm text-white/50">Enter your email or mobile number.</p>
        <input
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="Email or mobile"
          aria-label="Email or mobile"
          className={field + ' mt-5'}
        />
        {error}
        {submit('Send reset code')}
        <button type="button" onClick={() => go('signin')} className={quiet}>
          Back to sign in
        </button>
      </Shell>
    )
  }

  const signin = mode === 'signin'

  return (
    <Shell onSubmit={submitForm}>
      <div className="mb-5 flex items-center justify-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1ED760] text-sm font-black text-black">
          ∞
        </div>
        <span className="text-xl font-extrabold tracking-tight text-white">Nexus One</span>
      </div>

      <h1 className="text-center text-3xl font-bold tracking-tight text-white">
        {signin ? 'Welcome Back' : 'Create Account'}
      </h1>
      <p className="mt-2 text-center text-sm text-white/50">
        {signin ? 'Please enter your details to access dashboard' : 'Start your journey in under a minute'}
      </p>

      <div className="mt-7 space-y-4">
        {!signin && (
          <>
            <Field label="Name">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" className={field} />
            </Field>
            <Field label="Date of birth">
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={field + ' [color-scheme:dark]'} />
            </Field>
          </>
        )}
        <Field label={signin ? 'E-mail Address' : 'Email or mobile'}>
          <input
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={signin ? 'Enter Email ID' : 'Enter email or mobile'}
            autoComplete="username"
            className={field}
          />
        </Field>
        <Field label="Password">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter Password"
            autoComplete={signin ? 'current-password' : 'new-password'}
            className={field + ' pr-10'}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-white/50"
            aria-label="Toggle password visibility"
          >
            {showPassword ? '🙈' : '👁'}
          </button>
        </Field>
      </div>

      {signin && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-white/80">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 accent-[#1ED760]"
            />
            Remember me
          </label>
          <button type="button" onClick={() => go('forgot')} className={link}>
            Forgot Password?
          </button>
        </div>
      )}

      {error}
      {submit(signin ? 'Sign in' : 'Create account')}

      <p className="mt-5 text-center text-sm text-white/60">
        {signin ? "Don't have an account yet? " : 'Already have an account? '}
        <button type="button" onClick={() => go(signin ? 'signup' : 'signin')} className={link}>
          {signin ? 'Sign Up' : 'Sign In'}
        </button>
      </p>
    </Shell>
  )
}

export default AuthScreen