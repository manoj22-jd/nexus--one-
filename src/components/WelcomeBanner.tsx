import { useEffect, useState } from 'react'

function getGreeting(hour: number) {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function WelcomeBanner() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000 * 30)
    return () => clearInterval(timer)
  }, [])

  const dateText = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const timeText = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <section className="nx-panel relative flex flex-col items-center justify-between gap-6 overflow-hidden p-8 md:flex-row">
      <div className="nx-panel-glow" />

      <div className="relative z-10">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#d4af37] shadow-[0_0_10px_#d4af37]" />
          <span className="text-[10px] tracking-[0.28em] text-[#d4af37]/85">
            EXECUTIVE COMMAND // ACTIVE
          </span>
        </div>

        <h2 className="nx-gradient-text font-display break-words text-3xl font-black tracking-tight sm:text-4xl">
          {getGreeting(now.getHours())}, Manoj
        </h2>

        <p className="mt-2 max-w-md text-xs leading-relaxed text-[#e6dcc5]/75">
          A luxury AI ecosystem for tasks, research, vision and voice — crafted
          for precision and clarity.
        </p>

        <div className="mt-4 flex flex-wrap gap-3 text-[11px]">
          <span className="nx-pill">{dateText}</span>
          <span className="nx-pill">{timeText}</span>
        </div>
      </div>

      <div className="relative z-10 flex h-36 w-36 shrink-0 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-dashed border-[#d4af37]/40 animate-[orbitSlow_18s_linear_infinite]" />
        <span className="absolute inset-3 rounded-full border border-[#d4af37]/20" />
        <span className="absolute inset-6 rounded-full border border-dashed border-[#f5e6c8]/35 animate-[orbitSlow_10s_linear_infinite_reverse]" />
        <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#f5e6c8] via-[#d4af37] to-[#8a6505] font-display text-base font-black text-[#070604] animate-[pulseGold_3s_ease-in-out_infinite]">
          AI
        </span>
      </div>
    </section>
  )
}

export default WelcomeBanner