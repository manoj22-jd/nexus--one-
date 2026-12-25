import { useEffect, useState } from 'react'

function WelcomeBanner() {
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false)
          return 25 * 60
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [running])

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#A78BFA]/30 bg-gradient-to-br from-[#8055FF] via-[#7C5CFF] to-[#9D7BFF] p-7 shadow-[0_24px_60px_-24px_rgba(128,85,255,0.9)]">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#20D9FF]/25 blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: greeting */}
        <div>
          <h2 className="font-display text-4xl font-black tracking-tight text-white sm:text-5xl">
            Welcome back!
          </h2>
          <p className="mt-2 text-sm font-medium text-white/85">
            Your potential is endless. 🚀
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur">
              🔥 5 day streak
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur">
              ⭐ Rank #1
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur">
              ✅ 3 goals completed
            </span>
          </div>

          <p className="mt-4 text-[11px] text-white/60">
            {now.toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        {/* Right: Quick Focus Timer widget */}
        <div className="w-full max-w-[240px] rounded-2xl border border-white/25 bg-white/10 p-4 backdrop-blur-xl">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">
            Quick Focus Timer
          </p>
          <p className="mt-1 font-display text-3xl font-black text-white">
            {mm}:{ss}
          </p>

          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => setRunning((r) => !r)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-sm text-white transition hover:bg-white/30"
              title={running ? 'Pause' : 'Start'}
            >
              {running ? '⏸' : '▶'}
            </button>
            <button
              onClick={() => {
                setRunning(false)
                setSeconds(25 * 60)
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-sm text-white transition hover:bg-white/30"
              title="Reset"
            >
              ↺
            </button>
            <button
              onClick={() => {
                setRunning(false)
                setSeconds(5 * 60)
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-sm text-white transition hover:bg-white/30"
              title="5-minute break"
            >
              ☕
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WelcomeBanner