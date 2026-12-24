import { useEffect, useState } from 'react'

const STORAGE_KEY = 'nexus-one-intro-seen'

type IntroProps = {
  onDone: () => void
}

function Intro({ onDone }: IntroProps) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 2600)
    const t2 = setTimeout(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1')
      } catch {
        // storage blocked: intro will show again next time
      }
      onDone()
    }, 3200)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [onDone])

  function skip() {
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // ignore
    }
    onDone()
  }

  return (
    <div
      className={
        'fixed inset-0 z-50 flex items-center justify-center bg-[#070312] transition-opacity duration-600 ' +
        (leaving ? 'opacity-0' : 'opacity-100')
      }
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-purple-600/30 blur-[120px] animate-[drift_8s_ease-in-out_infinite]" />
        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-fuchsia-600/25 blur-[120px] animate-[drift_10s_ease-in-out_infinite_reverse]" />
        <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/20 blur-[100px] animate-[pulse_4s_ease-in-out_infinite]" />
      </div>

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative text-center">
        <div className="mx-auto mb-8 flex h-32 w-32 items-center justify-center">
          <div className="absolute h-32 w-32 rounded-full border border-purple-400/30 animate-[spin_6s_linear_infinite]">
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-purple-400 shadow-[0_0_20px_4px_rgba(168,85,247,0.8)]" />
          </div>
          <div className="absolute h-24 w-24 rounded-full border border-fuchsia-400/20 animate-[spin_4s_linear_infinite_reverse]">
            <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-fuchsia-400 shadow-[0_0_16px_3px_rgba(232,121,249,0.8)]" />
          </div>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-indigo-500 text-2xl font-black shadow-[0_0_40px_rgba(168,85,247,0.6)]">
            N
          </div>
        </div>

        <h1 className="bg-gradient-to-r from-white via-purple-200 to-fuchsia-200 bg-clip-text text-5xl font-black tracking-tight text-transparent opacity-0 animate-[fadeUp_1s_ease-out_0.3s_forwards]">
          NEXUS ONE
        </h1>
        <p className="mt-3 text-sm tracking-[0.3em] text-purple-200/60 opacity-0 animate-[fadeUp_1s_ease-out_0.8s_forwards]">
          UNIVERSAL AI ECOSYSTEM
        </p>

        <div className="mx-auto mt-10 h-0.5 w-64 overflow-hidden rounded-full bg-white/10 opacity-0 animate-[fadeUp_1s_ease-out_1.2s_forwards]">
          <div className="h-full w-full origin-left animate-[load_2s_ease-out_forwards] bg-gradient-to-r from-purple-500 to-fuchsia-400" />
        </div>
      </div>

      <button
        onClick={skip}
        className="absolute bottom-8 right-8 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-purple-200/70 backdrop-blur transition hover:bg-white/10 hover:text-white"
      >
        Skip intro →
      </button>
    </div>
  )
}

export default Intro