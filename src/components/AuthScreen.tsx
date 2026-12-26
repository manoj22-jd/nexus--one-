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
  const [username, setUsername] = useState('')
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
    if (name.trim() === '' || username.trim() === '' || identifier.trim() === '' || password === '' || dob === '') {
      setMessage('Please fill in all fields.')
      return
    }
    setLoading(true)
    const res = await post('/register-request-otp', {
      identifier: identifier.trim(),
      name: name.trim(),
      username: username.trim(),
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
    onSignedIn(res.body.user, res.body.access_token)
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
    'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]'

  if (step === 'otp' && mode !== 'forgot') {
    const isSignup = mode === 'signup'
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="nx-panel w-full max-w-md">
          <h2 className="text-2xl font-extrabold text-slate-900">
            {isSignup ? 'Verify your account' : 'Two-step verification'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            We sent a 6-digit code to <span className="font-semibold text-indigo-600">{identifier}</span>
          </p>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="000000"
            maxLength={6}
            className={field + ' mt-4 text-center text-2xl tracking-[0.5em]'}
          />
          {message !== '' && (
            <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {message}
            </p>
          )}
          <button
            onClick={isSignup ? submitSignupOtp : submitSigninOtp}
            disabled={loading}
            className="nx-btn-solid mt-4 w-full"
          >
            {loading ? 'Verifying...' : isSignup ? 'Verify & Create Account' : 'Verify & Sign In'}
          </button>
          <button
            onClick={backToForm}
            className="mt-3 w-full text-center text-sm text-slate-500 hover:text-slate-800"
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
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <div className="nx-panel w-full max-w-md">
            <h2 className="text-2xl font-extrabold text-slate-900">Reset password</h2>
            <p className="mt-2 text-sm text-slate-500">Enter your email or mobile number.</p>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email or mobile number"
              className={field + ' mt-4'}
            />
            {message !== '' && (
              <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {message}
              </p>
            )}
            <button onClick={submitForgotRequest} disabled={loading} className="nx-btn-solid mt-4 w-full">
              {loading ? 'Sending...' : 'Send reset code'}
            </button>
            <button onClick={backToSignin} className="mt-3 w-full text-center text-sm text-slate-500 hover:text-slate-800">
              ← Back to sign in
            </button>
          </div>
        </div>
      )
    }

    if (step === 'otp') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <div className="nx-panel w-full max-w-md">
            <h2 className="text-2xl font-extrabold text-slate-900">Enter reset code</h2>
            <p className="mt-2 text-sm text-slate-500">
              Code sent to <span className="font-semibold text-indigo-600">{identifier}</span>
            </p>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="000000"
              maxLength={6}
              className={field + ' mt-4 text-center text-2xl tracking-[0.5em]'}
            />
            {message !== '' && (
              <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {message}
              </p>
            )}
            <button onClick={submitForgotOtp} disabled={loading} className="nx-btn-solid mt-4 w-full">
              {loading ? 'Verifying...' : 'Verify code'}
            </button>
            <button onClick={backToForm} className="mt-3 w-full text-center text-sm text-slate-500 hover:text-slate-800">
              ← Back
            </button>
          </div>
        </div>
      )
    }

    if (step === 'reset') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <div className="nx-panel w-full max-w-md">
            <h2 className="text-2xl font-extrabold text-slate-900">New password</h2>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (8+ chars)"
              className={field + ' mt-4'}
            />
            {message !== '' && (
              <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {message}
              </p>
            )}
            <button onClick={submitForgotReset} disabled={loading} className="nx-btn-solid mt-4 w-full">
              {loading ? 'Saving...' : 'Reset password'}
            </button>
            <button onClick={backToSignin} className="mt-3 w-full text-center text-sm text-slate-500 hover:text-slate-800">
              ← Back to sign in
            </button>
          </div>
        </div>
      )
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="nx-panel w-full max-w-md text-center">
          <h2 className="text-2xl font-extrabold text-slate-900">Password reset complete</h2>
          <button onClick={backToSignin} className="nx-btn-solid mt-6 w-full">
            Go to sign in
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 p-4">
      <div className="pointer-events-none absolute -left-40 top-0 h-[480px] w-[480px] rounded-full bg-indigo-200/40 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[480px] w-[480px] rounded-full bg-violet-200/40 blur-[120px]" />

      <div className="nx-panel relative w-full max-w-md">
        <div className="nx-panel-glow" />

        <div className="relative mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-base font-black text-white shadow-lg shadow-indigo-200">
            N
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Nexus One</h1>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-indigo-600">
              Universal AI Ecosystem
            </p>
          </div>
        </div>

        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
          {mode === 'signin' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {mode === 'signin'
            ? 'Sign in with your username or email.'
            : 'Start in under a minute.'}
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
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                className={field}
              />
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-500">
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
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={mode === 'signup' ? 'Email' : 'Username or email'}
            className={field}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (8+ characters)"
            className={field}
          />
        </div>

        {message !== '' && (
          <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {message}
          </p>
        )}

        <button
          onClick={mode === 'signin' ? submitSignin : submitSignup}
          disabled={loading}
          className="nx-btn-solid mt-5 w-full"
        >
          {loading ? 'Please wait...' : mode === 'signin' ? 'Continue' : 'Create account'}
        </button>

        {mode === 'signin' && (
          <button
            onClick={() => {
              setMode('forgot')
              setStep('form')
              setMessage('')
            }}
            className="mt-3 w-full text-center text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            Forgot password?
          </button>
        )}

        <button
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin')
            setMessage('')
          }}
          className="mt-3 w-full text-center text-sm text-slate-500 hover:text-slate-800"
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