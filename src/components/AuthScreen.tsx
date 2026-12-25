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
    setStep('otp')
  }

  async function submitSignupOtp() {
    setMessage('')
    if (otp.trim() === '') {
      setMessage('Please enter the code.')
      return
    }
    setLoading(true)
    const res = await post('/verify-otp', {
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
    const res = await post('/login-request-otp', {
      identifier: identifier.trim(),
      password,
    })
    setLoading(false)
    if (!res.ok) {
      setMessage(res.body?.detail || 'Sign in failed.')
      return
    }
    setStep('otp')
  }

  async function submitSigninOtp() {
    setMessage('')
    if (otp.trim() === '') {
      setMessage('Please enter the code.')
      return
    }
    setLoading(true)
    const res = await post('/login-verify-otp', {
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

  function backToSignin() {
    setMode('signin')
    setStep('form')
    setOtp('')
    setIdentifier('')
    setNewPassword('')
    setMessage('')
  }

  const field =
    'w-full rounded-sm border border-[#d4af37]/25 bg-[#0c0a07] px-4 py-3 text-sm text-[#f5efe2] placeholder-[#d4af37]/35 outline-none transition-all focus:border-[#d4af37] focus:shadow-[0_0_0_3px_rgba(212,175,55,0.15)]'

  if (step === 'otp' && mode !== 'forgot') {
    const isSignup = mode === 'signup'
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060504] p-4 text-[#f5efe2]">
        <div className="nx-panel w-full max-w-md">
          <div className="nx-panel-glow" />
          <h2 className="nx-gradient-text font-display relative text-2xl font-black">
            {isSignup ? 'Verify your account' : 'Two-step verification'}
          </h2>
          <p className="relative mt-2 text-sm text-[#e6dcc5]/65">
            We sent a 6-digit code to <span className="text-[#d4af37]">{identifier}</span>
          </p>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="000000"
            maxLength={6}
            className={field + ' relative mt-4 text-center text-2xl tracking-[0.5em]'}
          />
          {message !== '' && (
            <p className="relative mt-3 border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {message}
            </p>
          )}
          <button
            onClick={isSignup ? submitSignupOtp : submitSigninOtp}
            disabled={loading}
            className="nx-btn-solid relative mt-4 w-full"
          >
            {loading ? 'Verifying...' : isSignup ? 'Verify & Create Account' : 'Verify & Sign In'}
          </button>
          <button
            onClick={backToForm}
            className="relative mt-3 w-full text-center text-sm text-[#e6dcc5]/60 hover:text-white"
          >
            ← Back
          </button>
        </div>
      </div>
    )
  }

  if (mode === 'forgot') {
    if (step === 'form') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#060504] p-4 text-[#f5efe2]">
          <div className="nx-panel w-full max-w-md">
            <div className="nx-panel-glow" />
            <h2 className="nx-gradient-text font-display relative text-2xl font-black">
              Reset password
            </h2>
            <p className="relative mt-2 text-sm text-[#e6dcc5]/65">
              Enter your email or mobile number.
            </p>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email or mobile number"
              className={field + ' relative mt-4'}
            />
            {message !== '' && (
              <p className="relative mt-3 border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                {message}
              </p>
            )}
            <button onClick={submitForgotRequest} disabled={loading} className="nx-btn-solid relative mt-4 w-full">
              {loading ? 'Sending...' : 'Send reset code'}
            </button>
            <button onClick={backToSignin} className="relative mt-3 w-full text-center text-sm text-[#e6dcc5]/60 hover:text-white">
              ← Back to sign in
            </button>
          </div>
        </div>
      )
    }

    if (step === 'otp') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#060504] p-4 text-[#f5efe2]">
          <div className="nx-panel w-full max-w-md">
            <div className="nx-panel-glow" />
            <h2 className="nx-gradient-text font-display relative text-2xl font-black">Enter reset code</h2>
            <p className="relative mt-2 text-sm text-[#e6dcc5]/65">
              Code sent to <span className="text-[#d4af37]">{identifier}</span>
            </p>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="000000"
              maxLength={6}
              className={field + ' relative mt-4 text-center text-2xl tracking-[0.5em]'}
            />
            {message !== '' && (
              <p className="relative mt-3 border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                {message}
              </p>
            )}
            <button onClick={submitForgotOtp} disabled={loading} className="nx-btn-solid relative mt-4 w-full">
              {loading ? 'Verifying...' : 'Verify code'}
            </button>
            <button onClick={backToForm} className="relative mt-3 w-full text-center text-sm text-[#e6dcc5]/60 hover:text-white">
              ← Back
            </button>
          </div>
        </div>
      )
    }

    if (step === 'reset') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#060504] p-4 text-[#f5efe2]">
          <div className="nx-panel w-full max-w-md">
            <div className="nx-panel-glow" />
            <h2 className="nx-gradient-text font-display relative text-2xl font-black">New password</h2>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (8+ chars)"
              className={field + ' relative mt-4'}
            />
            {message !== '' && (
              <p className="relative mt-3 border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                {message}
              </p>
            )}
            <button onClick={submitForgotReset} disabled={loading} className="nx-btn-solid relative mt-4 w-full">
              {loading ? 'Saving...' : 'Reset password'}
            </button>
            <button onClick={backToSignin} className="relative mt-3 w-full text-center text-sm text-[#e6dcc5]/60 hover:text-white">
              ← Back to sign in
            </button>
          </div>
        </div>
      )
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060504] p-4 text-[#f5efe2]">
        <div className="nx-panel w-full max-w-md text-center">
          <div className="nx-panel-glow" />
          <h2 className="nx-gradient-text font-display relative text-2xl font-black">Password reset complete</h2>
          <button onClick={backToSignin} className="nx-btn-solid relative mt-6 w-full">Go to sign in</button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060504] p-4 text-[#f5efe2]">
      <div className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-[#d4af37]/8 blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-[#b8860b]/8 blur-[130px]" />

      <div className="nx-panel relative w-full max-w-md">
        <div className="nx-panel-glow" />

        <div className="relative mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#f5e6c8] via-[#d4af37] to-[#8a6505] text-sm font-black text-[#070604]">
            N
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-wider text-[#f5e6c8]">NEXUS ONE</h1>
            <p className="text-[10px] tracking-[0.22em] text-[#d4af37]/60">PRIVATE AI ECOSYSTEM</p>
          </div>
        </div>

        <h2 className="nx-gradient-text font-display relative text-3xl font-black leading-tight">
          {mode === 'signin' ? 'Crafted for those who expect the best.' : 'Create your private workspace.'}
        </h2>
        <p className="relative mt-2 text-sm text-[#e6dcc5]/65">
          {mode === 'signin' ? 'Sign in with your email or mobile.' : 'Create your account in under a minute.'}
        </p>

        <div className="relative mt-4 space-y-3">
          {mode === 'signup' && (
            <>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={field}
              />
              <div>
                <label className="mb-1 block text-[10px] tracking-widest text-[#d4af37]/70">
                  DATE OF BIRTH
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
          <input
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Email or mobile number"
            className={field}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (8+ chars)"
            className={field}
          />
        </div>

        {message !== '' && (
          <p className="relative mt-3 border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {message}
          </p>
        )}

        <button
          onClick={mode === 'signin' ? submitSignin : submitSignup}
          disabled={loading}
          className="nx-btn-solid relative mt-4 w-full"
        >
          {loading ? 'Please wait...' : mode === 'signin' ? 'Continue' : 'Send verification code'}
        </button>

        {mode === 'signin' && (
          <button
            onClick={() => {
              setMode('forgot')
              setStep('form')
              setMessage('')
            }}
            className="relative mt-3 w-full text-center text-sm text-[#d4af37]/80 hover:text-white"
          >
            Forgot password?
          </button>
        )}

        <button
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin')
            setMessage('')
          }}
          className="relative mt-3 w-full text-center text-sm text-[#e6dcc5]/60 hover:text-white"
        >
          {mode === 'signin' ? "Don't have an account? Create one" : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  )
}

export default AuthScreen