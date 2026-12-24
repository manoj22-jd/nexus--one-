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
    <section className="nx-panel flex flex-col items-center justify-between gap-6 md:flex-row">
      <div className="nx-panel-glow" />

      {/* Left: text telemetry */}
      <div className="relative z-10">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00f5d4] shadow-[0_0_10px_#00f5d4]" />
          <span className="text-[10px] tracking-[0.28em] text-[#00f5d4]/80">
            ORBITAL COMMAND // ACTIVE
          </span>
        </div>
        <h2 className="nx-gradient-text text-3xl font-black tracking-tight sm:text-4xl">
          {getGreeting(now.getHours())}, Manoj
        </h2>
        <p className="mt-2 max-w-md text-xs leading-relaxed text-teal-100/70">
          All 7 neural modules are online. Your tasks, research, vision and
          voice systems are ready.
        </p>

        <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-teal-200/80">
          <span className="border border-[#00f5d4]/25 bg-[#00f5d4]/5 px-3 py-1">
            {dateText}
          </span>
          <span className="border border-[#ffb703]/25 bg-[#ffb703]/5 px-3 py-1 text-[#ffb703]">
            {timeText}
          </span>
        </div>
      </div>

      {/* Right: Signature Neural Orb */}
      <div className="relative z-10 flex h-36 w-36 shrink-0 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-dashed border-[#00f5d4]/40 animate-[orbitSlow_18s_linear_infinite]" />
        <span className="absolute inset-3 rounded-full border border-[#00f5d4]/20" />
        <span className="absolute inset-6 rounded-full border border-dashed border-[#ffb703]/40 animate-[orbitSlow_10s_linear_infinite_reverse]" />
        <span className="absolute inset-10 rounded-full border border-[#ffb703]/20" />
        <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#00f5d4] to-[#ffb703] text-base font-black text-[#05030c] animate-[pulseCore_3s_ease-in-out_infinite]">
          AI
        </span>
      </div>
    </section>
  )
}

export default WelcomeBanner