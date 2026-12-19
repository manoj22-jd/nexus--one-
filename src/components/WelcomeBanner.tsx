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
    <section className="relative overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-900/50 via-[#12082b] to-[#070312] p-8">
      <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-purple-500/30 blur-3xl" />

      <div className="relative">
        <h2 className="text-3xl font-bold">
          {getGreeting(now.getHours())}, Boss 👋
        </h2>
        <p className="mt-2 text-purple-200/70">
          Here is what NEXUS ONE prepared for you today.
        </p>

        <div className="mt-5 inline-flex gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-purple-100">
          <span>📅 {dateText}</span>
          <span>🕒 {timeText}</span>
        </div>
      </div>
    </section>
  )
}

export default WelcomeBanner