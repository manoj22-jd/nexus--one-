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

  function backToWelcome() {
    setMode('signin')
    setStep('form')
    setOtp('')
    setIdentifier('')
    setNewPassword('')
    setMessage('')
  }

  const field =
    'w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#FFB020] focus:shadow-[0_0_0_3px_rgba(255,176,32,0.18)]'

  // OTP step
  if (step === 'otp') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A4F4B] p-4">
        <div className="w-full max-w-sm rounded-3xl bg-[#050505] p-6 shadow-2xl">
          <h2 className="text-xl font-bold text-white">
            {otpMode === 'signup' ? 'Verify your account' : otpMode === 'signin' ? 'Two-factor verification' : 'Enter reset code'}
          </h2>
          <p className="mt-1 text-sm text-white/60">
            Code sent to <span className="text-[#FFB020]">{identifier}</span>
          </p>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="000000"
            maxLength={6}
            className={field + ' mt-4 text-center text-2xl tracking-[0.5em]'}
          />
          {message !== '' && (
            <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
              {message}
            </p>
          )}
          <button
            onClick={otpMode === 'forgot' ? submitForgotOtp : submitOtp}
            disabled={loading}
            className="mt-4 w-full rounded-xl bg-[#FFB020] py-3 text-sm font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? 'Verifying...' : otpMode === 'signup' ? 'Verify & Create Account' : otpMode === 'signin' ? 'Verify & Sign In' : 'Verify code'}
          </button>
          <button
            onClick={backToForm}
            className="mt-3 w-full text-center text-sm text-white/60 hover:text-white"
          >
            ← Back
          </button>
        </div>
      </div>
    )
  }

  // Forgot password steps
  if (mode === 'forgot') {
    if (step === 'form') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0A4F4B] p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#050505] p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white">Reset password</h2>
            <p className="mt-1 text-sm text-white/60">Enter your email or mobile number.</p>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email or mobile number"
              className={field + ' mt-4'}
            />
            {message !== '' && (
              <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
                {message}
              </p>
            )}
            <button
              onClick={submitForgotRequest}
              disabled={loading}
              className="mt-4 w-full rounded-xl bg-[#FFB020] py-3 text-sm font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send reset code'}
            </button>
            <button
              onClick={backToWelcome}
              className="mt-3 w-full text-center text-sm text-white/60 hover:text-white"
            >
              ← Back
            </button>
          </div>
        </div>
      )
    }

    if (step === 'reset') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0A4F4B] p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#050505] p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white">New password</h2>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (8+ chars)"
              className={field + ' mt-4'}
            />
            {message !== '' && (
              <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
                {message}
              </p>
            )}
            <button
              onClick={submitForgotReset}
              disabled={loading}
              className="mt-4 w-full rounded-xl bg-[#FFB020] py-3 text-sm font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Reset password'}
            </button>
            <button
              onClick={backToWelcome}
              className="mt-3 w-full text-center text-sm text-white/60 hover:text-white"
            >
              ← Back
            </button>
          </div>
        </div>
      )
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A4F4B] p-4">
        <div className="w-full max-w-sm rounded-3xl bg-[#050505] p-6 text-center shadow-2xl">
          <h2 className="text-xl font-bold text-white">Password reset complete</h2>
          <button
            onClick={backToWelcome}
            className="mt-6 w-full rounded-xl bg-[#FFB020] py-3 text-sm font-semibold text-black transition hover:brightness-110"
          >
            Go to sign in
          </button>
        </div>
      </div>
    )
  }

  // Welcome screen — matches the screenshot
  if (step === 'form' && mode === 'signin' && identifier === '' && password === '') {
    return (
      <div className="relative flex min-h-screen flex-col bg-[#0A4F4B]">
        {/* Top teal area with logo */}
        <div className="flex flex-1 items-center justify-center">
          <h1 className="text-4xl font-bold tracking-tight text-[#FFB020]">
            Nexus One
            <span className="ml-2 inline-block h-4 w-4 rounded-full bg-[#FFB020] align-middle" />
          </h1>
        </div>

        {/* Bottom sheet with auth buttons */}
        <div className="rounded-t-[2rem] bg-[#050505] p-6 pb-8 shadow-2xl">
          <div className="space-y-3">
            {/* Continue with Apple */}
            <button
              onClick={() => setMessage('Apple sign-in is not configured. Please use email.')}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3.5 text-sm font-semibold text-black transition hover:bg-white/90"
            >
              <span className="text-lg"></span>
              Continue with Apple
            </button>

            {/* Continue with Google */}
            <button
              onClick={() => setMessage('Google sign-in is not configured. Please use email.')}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2A2A2A] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#333]"
            >
              <span className="text-lg">G</span>
              Continue with Google
            </button>

            {/* Sign up with email */}
            <button
              onClick={() => {
                setMode('signup')
                setMessage('')
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2A2A2A] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#333]"
            >
              <span className="text-lg">✉</span>
              Sign up with email
            </button>

            {/* Log in */}
            <button
              onClick={() => {
                setMode('signin')
                setIdentifier('x')
                setMessage('')
              }}
              className="flex w-full items-center justify-center rounded-2xl border border-white/15 bg-transparent px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-white/5"
            >
              Log in
            </button>
          </div>

          {message !== '' && (
            <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-center text-xs text-rose-300">
              {message}
            </p>
          )}

          <p className="mt-6 text-center text-xs text-white/30">
            By continuing you agree to our Terms & Privacy Policy
          </p>
        </div>
      </div>
    )
  }

  // Sign in / Sign up form
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A4F4B] p-4">
      <div className="w-full max-w-sm rounded-3xl bg-[#050505] p-6 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFB020] text-base font-black text-black">
            N
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">Nexus One</h1>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#FFB020]">
              AI Study Platform
            </p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-white">
          {mode === 'signin' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="mt-1 text-sm text-white/60">
          {mode === 'signin' ? 'Sign in with your email or mobile number.' : 'Start in under a minute.'}
        </p>

        <div className="mt-5 space-y-3">
          {mode === 'signup' && (
            <>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={field}
              />
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-white/50">
                  Date of birth
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className={field}
                />
              </div>
            </>
          )}
          <input
            value={identifier === 'x' ? '' : identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Email or mobile number"
            className={field}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && mode === 'signin') submitSignin()
            }}
            placeholder="Password (8+ characters)"
            className={field}
          />
        </div>

        {message !== '' && (
          <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {message}
          </p>
        )}

        <button
          onClick={mode === 'signin' ? submitSignin : submitSignup}
          disabled={loading}
          className="mt-5 w-full rounded-xl bg-[#FFB020] py-3 text-sm font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
        >
          {loading ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>

        {mode === 'signin' && (
          <button
            onClick={() => {
              setMode('forgot')
              setStep('form')
              setMessage('')
            }}
            className="mt-3 w-full text-center text-sm font-medium text-[#FFB020] hover:text-white"
          >
            Forgot password?
          </button>
        )}

        <button
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin')
            setMessage('')
            setIdentifier('')
          }}
          className="mt-3 w-full text-center text-sm text-white/60 hover:text-white"
        >
          {mode === 'signin'
            ? "Don't have an account? Sign up"
            : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  )
}

export default AuthScreen