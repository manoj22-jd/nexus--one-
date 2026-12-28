import { useState } from 'react'

export type User = {
  id: number
  email: string | null
  name: string
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const BASE_URL = `${API_BASE}/api/v1/auth`

type AuthScreenProps = {
  onSignedIn: (user: User, token: string) => void
}

type Flow = 'signin' | 'signup' | 'forgot'

function AuthScreen({ onSignedIn }: AuthScreenProps) {
  const [mode, setMode] = useState<Flow>('signin')
  const [step, setStep] = useState<'form' | 'otp' | 'reset' | 'done'>('form')
  const [name, setName] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [dob, setDob] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [otpMode, setOtpMode] = useState<'signup' | 'signin' | 'forgot'>('signup')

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
      // ignore
    }
    return { ok: response.ok, status: response.status, body }
  }

  async function submitSignup() {
    setMessage('')
    if (name.trim() === '' || identifier.trim() === '' || password === '' || dob === '') {
      setMessage('Please fill in all fields.')
      return
    }
    setLoading(true)
    const res = await post('/register-request-otp', {
      identifier: identifier.trim(),
      name: name.trim(),
      password,
      date_of_birth: dob,
    })
    setLoading(false)
    if (!res.ok) {
      setMessage(res.body?.detail || 'Could not send OTP.')
      return
    }
    setOtpMode('signup')
    setStep('otp')
  }

  async function submitOtp() {
    setMessage('')
    if (otp.trim() === '') {
      setMessage('Please enter the code.')
      return
    }
    setLoading(true)
    const path = otpMode === 'signin' ? '/login-verify-otp' : '/verify-otp'
    const res = await post(path, {
      identifier: identifier.trim(),
      otp: otp.trim(),
    })
    setLoading(false)
    if (!res.ok) {
      setMessage(res.body?.detail || 'Verification failed.')
      return
    }
    onSignedIn(res.body.user, res.body.access_token)
  }

  async function submitSignin() {
    setMessage('')
    if (identifier.trim() === '' || password === '') {
      setMessage('Please enter your email/mobile and password.')
      return
    }
    setLoading(true)
    const res = await post('/login', {
      identifier: identifier.trim(),
      password,
    })
    setLoading(false)

    if (res.status === 202 && res.body?.otp_required) {
      setOtpMode('signin')
      setStep('otp')
      return
    }

    if (!res.ok) {
      setMessage(res.body?.detail || 'Sign in failed.')
      return
    }
    if (remember) {
      try {
        localStorage.setItem('nexus-one-remember', identifier.trim())
      } catch {
        // ignore
      }
    }
    onSignedIn(res.body.user, res.body.access_token)
  }

  async function submitForgotRequest() {
    setMessage('')
    if (identifier.trim() === '') {
      setMessage('Enter your email or mobile number.')
      return
    }
    setLoading(true)
    const res = await post('/forgot-request-otp', { identifier: identifier.trim() })
    setLoading(false)
    if (!res.ok) {
      setMessage(res.body?.detail || 'Could not send reset code.')
      return
    }
    setMessage(res.body?.message || 'Reset code sent.')
    setOtpMode('forgot')
    setStep('otp')
  }

  async function submitForgotOtp() {
    setMessage('')
    if (otp.trim() === '') {
      setMessage('Please enter the code.')
      return
    }
    setLoading(true)
    const res = await post('/forgot-verify-otp', {
      identifier: identifier.trim(),
      otp: otp.trim(),
    })
    setLoading(false)
    if (!res.ok) {
      setMessage(res.body?.detail || 'Verification failed.')
      return
    }
    setStep('reset')
  }

  async function submitForgotReset() {
    setMessage('')
    if (newPassword.length < 8) {
      setMessage('New password must be at least 8 characters.')
      return
    }
    setLoading(true)
    const res = await post('/forgot-reset-password', {
      identifier: identifier.trim(),
      otp: otp.trim(),
      new_password: newPassword,
    })
    setLoading(false)
    if (!res.ok) {
      setMessage(res.body?.detail || 'Could not reset password.')
      return
    }
    setStep('done')
  }

  function backToForm() {
    setStep('form')
    setOtp('')
    setMessage('')
  }

  const field =
    'w-full rounded-lg border border-white/10 bg-[#121212] px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#1ED760] focus:shadow-[0_0_0_3px_rgba(30,215,96,0.15)]'

  // ---------- OTP ----------
  if (step === 'otp') {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] p-4">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-[#1ED760]/20 blur-[120px]" />
        <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0B0B0B] p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white">
            {otpMode === 'signup' ? 'Verify your account' : otpMode === 'signin' ? 'Two-factor verification' : 'Enter reset code'}
          </h2>
          <p className="mt-2 text-sm text-white/50">
            Code sent to <span className="text-[#1ED760]">{identifier}</span>
          </p>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="000000"
            maxLength={6}
            className={field + ' mt-5 text-center text-2xl tracking-[0.5em]'}
          />
          {message !== '' && (
            <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
              {message}
            </p>
          )}
          <button
            onClick={otpMode === 'forgot' ? submitForgotOtp : submitOtp}
            disabled={loading}
            className="mt-5 w-full rounded-lg bg-[#1ED760] py-3 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? 'Verifying...' : otpMode === 'signup' ? 'Verify & Create Account' : otpMode === 'signin' ? 'Verify & Sign In' : 'Verify code'}
          </button>
          <button
            onClick={backToForm}
            className="mt-3 w-full text-center text-sm text-white/50 hover:text-white"
          >
            ← Back
          </button>
        </div>
      </div>
    )
  }

  // ---------- FORGOT ----------
  if (mode === 'forgot') {
    if (step === 'form') {
      return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] p-4">
          <div className="pointer-events-none absolute left-1/2 top-0 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-[#1ED760]/20 blur-[120px]" />
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0B0B0B] p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-white">Forgot password</h2>
            <p className="mt-2 text-sm text-white/50">Enter your email or mobile number.</p>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter Email ID"
              className={field + ' mt-5'}
            />
            {message !== '' && (
              <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
                {message}
              </p>
            )}
            <button
              onClick={submitForgotRequest}
              disabled={loading}
              className="mt-5 w-full rounded-lg bg-[#1ED760] py-3 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send reset code'}
            </button>
            <button
              onClick={() => {
                setMode('signin')
                setStep('form')
                setMessage('')
              }}
              className="mt-3 w-full text-center text-sm text-white/50 hover:text-white"
            >
              ← Back to sign in
            </button>
          </div>
        </div>
      )
    }

    if (step === 'reset') {
      return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] p-4">
          <div className="pointer-events-none absolute left-1/2 top-0 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-[#1ED760]/20 blur-[120px]" />
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0B0B0B] p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-white">New password</h2>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (8+ chars)"
              className={field + ' mt-5'}
            />
            {message !== '' && (
              <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
                {message}
              </p>
            )}
            <button
              onClick={submitForgotReset}
              disabled={loading}
              className="mt-5 w-full rounded-lg bg-[#1ED760] py-3 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Reset password'}
            </button>
            <button
              onClick={() => {
                setMode('signin')
                setStep('form')
                setMessage('')
              }}
              className="mt-3 w-full text-center text-sm text-white/50 hover:text-white"
            >
              ← Back to sign in
            </button>
          </div>
        </div>
      )
    }

    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] p-4">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-[#1ED760]/20 blur-[120px]" />
        <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0B0B0B] p-8 text-center shadow-2xl">
          <h2 className="text-2xl font-bold text-white">Password reset complete</h2>
          <button
            onClick={() => {
              setMode('signin')
              setStep('form')
              setMessage('')
            }}
            className="mt-6 w-full rounded-lg bg-[#1ED760] py-3 text-sm font-bold text-black transition hover:brightness-110"
          >
            Go to sign in
          </button>
        </div>
      </div>
    )
  }

  // ---------- SIGN IN / SIGN UP (matches the TradePulse screenshot) ----------
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] p-4">
      {/* Green glow at top */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-[340px] w-[700px] -translate-x-1/2 rounded-full bg-[#1ED760]/20 blur-[130px]" />
      {/* Vertical light rays behind the card */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 flex justify-center gap-1 opacity-40">
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            className="h-full w-[2px] bg-gradient-to-b from-transparent via-[#1ED760]/50 to-transparent"
            style={{ opacity: 0.2 + (i % 3) * 0.2 }}
          />
        ))}
      </div>

      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0B0B0B] p-8 shadow-2xl">
        {/* Brand */}
        <div className="mb-5 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1ED760] text-sm font-black text-black">
            ∞
          </div>
          <span className="text-xl font-extrabold tracking-tight text-white">
            Nexus One
          </span>
        </div>

        <h1 className="text-center text-3xl font-bold tracking-tight text-white">
          {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
        </h1>
        <p className="mt-2 text-center text-sm text-white/50">
          {mode === 'signin'
            ? 'Please enter your details to access dashboard'
            : 'Start your journey in under a minute'}
        </p>

        {/* Google + Apple buttons */}
        <div className="mt-7 flex gap-3">
          <button
            onClick={() => setMessage('Google sign-in is not configured. Use email.')}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#121212] py-3 text-sm font-semibold text-white transition hover:bg-[#1a1a1a]"
          >
            <span className="text-lg font-bold text-[#4285F4]">G</span>
          </button>
          <button
            onClick={() => setMessage('Apple sign-in is not configured. Use email.')}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#121212] py-3 text-sm font-semibold text-white transition hover:bg-[#1a1a1a]"
          >
            <span className="text-lg"></span>
          </button>
        </div>

        {/* Divider */}
        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-white/40">Or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Form */}
        <div className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="mb-1.5 block text-sm text-white/80">
                  Name <span className="text-rose-400">*</span>
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className={field}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-white/80">
                  Date of birth <span className="text-rose-400">*</span>
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className={field + ' [color-scheme:dark]'}
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1.5 block text-sm text-white/80">
              {mode === 'signup' ? 'Email or mobile' : 'E-mail Address'}{' '}
              <span className="text-rose-400">*</span>
            </label>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter Email ID"
              className={field}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-white/80">
              Password <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && mode === 'signin') submitSignin()
                }}
                placeholder="Enter Password"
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
            </div>
          </div>
        </div>

        {/* Remember me + Forgot */}
        {mode === 'signin' && (
          <div className="mt-4 flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-white/80">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-transparent accent-[#1ED760]"
              />
              Remember me
            </label>
            <button
              onClick={() => {
                setMode('forgot')
                setStep('form')
                setMessage('')
              }}
              className="text-sm font-medium text-[#1ED760] hover:underline"
            >
              Forgot Password?
            </button>
          </div>
        )}

        {message !== '' && (
          <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {message}
          </p>
        )}

        <button
          onClick={mode === 'signin' ? submitSignin : submitSignup}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-[#1ED760] py-3.5 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-50"
        >
          {loading
            ? 'Please wait...'
            : mode === 'signin'
              ? 'Sign in'
              : 'Create account'}
        </button>

        <p className="mt-5 text-center text-sm text-white/60">
          {mode === 'signin' ? "Don't have an account yet? " : 'Already have an account? '}
          <button
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin')
              setMessage('')
            }}
            className="font-semibold text-[#1ED760] hover:underline"
          >
            {mode === 'signin' ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default AuthScreen