import { useEffect, useRef } from 'react'

export default function LiveBackground() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let frame = 0

    const dust = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.6 + 0.4,
      s: Math.random() * 0.00012 + 0.00004,
      p: Math.random() * 6.28,
    }))

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * d
      canvas.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
    }

    const draw = (time: number) => {
      const t = time / 1000
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#07060f'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      const ribbons = ['128,85,255', '212,175,55', '32,160,255']
      ribbons.forEach((color, i) => {
        const base = h * (0.25 + i * 0.27)
        const fade = ctx.createLinearGradient(0, 0, w, 0)
        fade.addColorStop(0, `rgba(${color},0)`)
        fade.addColorStop(0.5, `rgba(${color},0.09)`)
        fade.addColorStop(1, `rgba(${color},0)`)
        ctx.strokeStyle = fade
        for (let k = 0; k < 6; k++) {
          ctx.lineWidth = 34 - k * 5
          ctx.beginPath()
          for (let x = 0; x <= w + 40; x += 40) {
            const y =
              base +
              Math.sin(x * 0.003 + t * 0.35 + i * 2 + k * 0.15) * 70 +
              Math.sin(x * 0.0012 - t * 0.2 + i) * 50
            if (x === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.stroke()
        }
      })

      dust.forEach((p) => {
        const y = ((p.y - time * p.s * 0.2) % 1 + 1) % 1
        const glow = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.8 + p.p))
        ctx.fillStyle = `rgba(245,215,140,${glow})`
        ctx.beginPath()
        ctx.arc(p.x * w + Math.sin(t * 0.3 + p.p) * 14, y * h, p.r, 0, 6.28)
        ctx.fill()
      })

      if (!still) frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
}
