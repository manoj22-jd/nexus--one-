import { useState } from 'react'

export type User = {
  id: number
  email: string
  name: string
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const BASE_URL = `${API_BASE}/api/v1/auth`

type AuthScreenProps = {
  onSignedIn: (user: User, token: string) => void
}

function AuthScreen({ onSignedIn }: AuthScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [step, setStep] = useState<'form' | 'otp'>('form')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [dob, setDob] = useState('')
  const [otp, setOtp] = useState('')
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
    if (
      name.trim() === '' ||
      email.trim() === '' ||
      password === '' ||
      dob === ''
    ) {
      setMessage('Please fill in all fields.')
      return
    }
    setLoading(true)
    const res = await post('/register-request-otp', {
      name: name.trim(),
      email: email.trim(),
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
      setMessage('Please enter the code from your email.')
      return
    }
    setLoading(true)
    const res = await post('/verify-otp', {
      email: email.trim(),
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
    if (email.trim() === '' || password === '') {
      setMessage('Please enter your email and password.')
      return
    }
    setLoading(true)
    const res = await post('/login-request-otp', {
      email: email.trim(),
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
      setMessage('Please enter the code from your email.')
      return
    }
    setLoading(true)
    const res = await post('/login-verify-otp', {
      email: email.trim(),
      otp: otp.trim(),
    })
    setLoading(false)
    if (!res.ok) {
      setMessage(res.body?.detail || 'Verification failed.')
      return
    }
    onSignedIn(res.body.user, res.body.access_token)
  }

  function backToForm() {
    setStep('form')
    setOtp('')
    setMessage('')
  }

  const field =
    'w-full rounded-xl border border-[#00f5d4]/20 bg-[#04020b]/60 px-4 py-3 text-sm text-white placeholder-teal-200/30 outline-none transition-all focus:border-[#00f5d4]/60 focus:shadow-[0_0_0_4px_rgba(0,245,212,0.1)]'

  if (step === 'otp') {
    const isSignup = mode === 'signup'
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05030c] p-4 text-white">
        <div className="nx-panel w-full max-w-md">
          <div className="nx-panel-glow" />
          <h2 className="nx-gradient-text relative text-2xl font-black">
            {isSignup ? 'Verify your email' : 'Two-step verification'}
          </h2>
          <p className="relative mt-2 text-sm text-teal-200/60">
            We sent a 6-digit code to{' '}
            <span className="text-[#00f5d4]">{email}</span>
          </p>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Enter 6-digit code"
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
            className="nx-btn relative mt-4 w-full"
          >
            {loading
              ? 'Verifying...'
              : isSignup
                ? 'Verify & Create Account'
                : 'Verify & Sign In'}
          </button>
          <button
            onClick={backToForm}
            className="relative mt-3 w-full text-center text-sm text-teal-200/60 hover:text-white"
          >
            ← Back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05030c] p-4 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-[#00f5d4]/10 blur-[130px]" />
        <div className="absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-[#ffb703]/10 blur-[130px]" />
      </div>

      <div className="nx-panel relative w-full max-w-md">
        <div className="nx-panel-glow" />

        <div className="relative mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#00f5d4] to-[#ffb703] text-sm font-black text-[#05030c]">
            N
          </div>
          <div>
            <h1 className="text-lg font-black tracking-wider text-white">
              NEXUS ONE
            </h1>
            <p className="text-[10px] tracking-[0.2em] text-[#00f5d4]/50">
              NEURAL ECOSYSTEM
            </p>
          </div>
        </div>

        <h2 className="relative text-xl font-bold">
          {mode === 'signin' ? 'Welcome back' : 'Create your account'}
        </h2>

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
                <label className="mb-1 block text-[10px] tracking-widest text-[#00f5d4]/70">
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
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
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
          className="nx-btn relative mt-4 w-full"
        >
          {loading
            ? 'Please wait...'
            : mode === 'signin'
              ? 'Continue'
              : 'Send verification code'}
        </button>

        <button
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin')
            setMessage('')
          }}
          className="relative mt-3 w-full text-center text-sm text-teal-200/60 hover:text-white"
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