import { useEffect, useState } from 'react'

const STORAGE_KEY = 'nexus-one-intro-seen'

type IntroProps = {
  onDone: () => void
}

function Intro({ onDone }: IntroProps) {
  const [leaving, setLeaving] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 2600)
    const t2 = setTimeout(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1')
      } catch {
        // ignore
      }
      onDone()
    }, 3200)

    const prog = setInterval(() => {
      setProgress((p) => Math.min(100, p + 2.5))
    }, 70)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearInterval(prog)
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
        'fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#080B18] transition-opacity duration-600 ' +
        (leaving ? 'opacity-0' : 'opacity-100')
      }
    >
      {/* Ambient orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[540px] w-[540px] rounded-full bg-[#8055FF]/25 blur-[130px] animate-[floatSlow_9s_ease-in-out_infinite]" />
        <div className="absolute -bottom-40 -right-40 h-[540px] w-[540px] rounded-full bg-[#20D9FF]/20 blur-[130px] animate-[floatReverse_11s_ease-in-out_infinite]" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(128,85,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(128,85,255,0.6) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
      </div>

      <div className="relative text-center">
        {/* Rotating 3D rings */}
        <div className="mx-auto mb-10 flex h-40 w-40 items-center justify-center">
          <div className="absolute h-40 w-40 rounded-full border border-[#8055FF]/40 animate-[spinSlow_10s_linear_infinite]">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#20D9FF] shadow-[0_0_24px_6px_rgba(32,217,255,0.9)]" />
          </div>
          <div className="absolute h-28 w-28 rounded-full border border-dashed border-[#20D9FF]/40 animate-[spinSlow_7s_linear_infinite_reverse]">
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#B18CFF] shadow-[0_0_18px_4px_rgba(177,140,255,0.9)]" />
          </div>
          <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8055FF] via-[#B18CFF] to-[#20D9FF] text-3xl font-black text-[#080B18] shadow-[0_0_60px_rgba(128,85,255,0.8)] animate-[pulseGlow_3s_ease-in-out_infinite]">
            N
          </div>
        </div>

        <h1 className="nx-gradient-text font-display text-5xl font-black tracking-tight opacity-0 animate-[fadeUp_1s_ease-out_0.3s_forwards]">
          NEXUS ONE
        </h1>
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.35em] text-[#20D9FF]/70 opacity-0 animate-[fadeUp_1s_ease-out_0.8s_forwards]">
          Your Future. Your Intelligence. Your Nexus.
        </p>

        <div className="mx-auto mt-10 h-1 w-72 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8055FF] via-[#B18CFF] to-[#20D9FF] transition-[width] duration-100"
            style={{ width: progress + '%' }}
          />
        </div>
        <p className="mt-3 text-[10px] uppercase tracking-widest text-white/40">
          Initializing AI ecosystem · {Math.round(progress)}%
        </p>
      </div>

      <button
        onClick={skip}
        className="absolute bottom-8 right-8 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-white/60 backdrop-blur transition hover:bg-white/10 hover:text-white"
      >
        Skip intro →
      </button>
    </div>
  )
}

export default Intro