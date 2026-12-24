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
    <section className="relative overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-900/40 via-[#140a30] to-[#070312] p-8 shadow-[0_20px_80px_-30px_rgba(168,85,247,0.5)]">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-purple-500/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-fuchsia-500/20 blur-3xl" />

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative">
        <p className="mb-2 text-xs tracking-[0.25em] text-purple-300/70">
          DASHBOARD
        </p>
        <h2 className="bg-gradient-to-r from-white to-purple-200 bg-clip-text text-4xl font-black tracking-tight text-transparent">
          {getGreeting(now.getHours())}, Boss 👋
        </h2>
        <p className="mt-2 max-w-lg text-purple-200/70">
          Here is what NEXUS ONE prepared for you today. Your tasks, studies and
          AI assistant are all ready.
        </p>

        <div className="mt-5 inline-flex flex-wrap gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-purple-100 backdrop-blur">
          <span>📅 {dateText}</span>
          <span className="text-purple-300/40">•</span>
          <span>🕒 {timeText}</span>
        </div>
      </div>
    </section>
  )
}

export default WelcomeBanner