import { useEffect, useRef } from 'react'

function LiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)

    function resize() {
      if (!canvas) return
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', resize)

    const isMobile = window.innerWidth < 768
    const COUNT = isMobile ? 35 : Math.min(90, Math.floor((w * h) / 22000))

    type P = {
      x: number
      y: number
      r: number
      vx: number
      vy: number
      a: number
      hue: number
    }

    const particles: P[] = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      a: 0.15 + Math.random() * 0.4,
      hue: Math.random() < 0.5 ? 262 : 190,
    }))

    let t = 0

    function draw() {
      if (!ctx) return
      ctx.clearRect(0, 0, w, h)
      t += 0.005

      ctx.lineWidth = 0.6
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j]
          const dx = p.x - q.x
          const dy = p.y - q.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 110) {
            const alpha = (1 - dist / 110) * 0.12
            ctx.strokeStyle = `hsla(${p.hue}, 90%, 70%, ${alpha})`
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.stroke()
          }
        }
      }

      for (const p of particles) {
        p.x += p.vx + Math.sin(t + p.y * 0.002) * 0.05
        p.y += p.vy + Math.cos(t + p.x * 0.002) * 0.05

        if (p.x < -10) p.x = w + 10
        if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10
        if (p.y > h + 10) p.y = -10

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4)
        grad.addColorStop(0, `hsla(${p.hue}, 95%, 75%, ${p.a})`)
        grad.addColorStop(1, `hsla(${p.hue}, 95%, 75%, 0)`)
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = `hsla(${p.hue}, 100%, 85%, ${Math.min(1, p.a + 0.4)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 0.6, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[#080B18]" />

      <div className="absolute -left-40 -top-40 h-[620px] w-[620px] rounded-full bg-[#8055FF]/25 blur-[140px] animate-[drift_16s_ease-in-out_infinite]" />
      <div className="absolute -right-40 top-1/3 h-[520px] w-[520px] rounded-full bg-[#20D9FF]/18 blur-[140px] animate-[drift_20s_ease-in-out_infinite_reverse]" />
      <div className="absolute bottom-[-10rem] left-1/3 h-[520px] w-[520px] rounded-full bg-[#B18CFF]/18 blur-[140px] animate-[drift_24s_ease-in-out_infinite]" />

      <div className="absolute left-1/4 top-[-10%] h-[120%] w-[1px] rotate-[18deg] bg-gradient-to-b from-transparent via-[#8055FF]/30 to-transparent" />
      <div className="absolute left-3/4 top-[-10%] h-[120%] w-[1px] rotate-[-14deg] bg-gradient-to-b from-transparent via-[#20D9FF]/25 to-transparent" />

      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(128,85,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(128,85,255,0.6) 1px, transparent 1px)',
          backgroundSize: '52px 52px',
          maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 85%)',
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(8,11,24,0.75)_100%)]" />
    </div>
  )
}

export default LiveBackground