import { motion } from 'framer-motion'

type LandingPageProps = {
  onStart: () => void
  onPrivacy: () => void
  onTerms: () => void
}

const features = [
  {
    icon: '🧠',
    title: 'Nexus AI Tutor',
    desc: 'An assistant that explains, plans and answers in simple steps.',
  },
  {
    icon: '📚',
    title: 'Smart Study Planner',
    desc: 'AI-generated day-by-day plans tailored to your exam date.',
  },
  {
    icon: '📝',
    title: 'Notes & Summarizer',
    desc: 'Write, store and get instant AI summaries of long notes.',
  },
  {
    icon: '🎯',
    title: 'Quiz Generator',
    desc: 'Practice with AI-created multiple-choice quizzes on any topic.',
  },
  {
    icon: '⏱️',
    title: 'Focus Studio',
    desc: 'Pomodoro timer with streaks to build consistent study habits.',
  },
  {
    icon: '🚀',
    title: 'Career & Skills',
    desc: 'Track skills, build resumes and prepare for your next step.',
  },
]

const steps = [
  { n: '01', title: 'Sign in with OTP', desc: 'Secure passwordless verification by email or mobile.' },
  { n: '02', title: 'Ask your AI tutor', desc: 'Get explanations, plans and answers instantly.' },
  { n: '03', title: 'Build your study system', desc: 'Tasks, notes, exams, quizzes and focus sessions in one place.' },
]

const testimonials = [
  {
    name: 'Aarav S.',
    role: 'Engineering student',
    text: 'Nexus One replaced five apps I was juggling. The AI study plan alone saved my semester.',
  },
  {
    name: 'Priya M.',
    role: 'Medical aspirant',
    text: 'The quiz generator and focus studio finally made daily revision a habit.',
  },
  {
    name: 'Rohan K.',
    role: 'CS student',
    text: 'It feels like a premium product, not a college project. The voice assistant is genuinely useful.',
  },
]

const faqs = [
  {
    q: 'Is Nexus One free to start?',
    a: 'Yes. You can create an account with email OTP verification and start using all core modules immediately.',
  },
  {
    q: 'How is my data protected?',
    a: 'Passwords are stored as Argon2 hashes, sessions use JWT, and each account is isolated in its own database records.',
  },
  {
    q: 'Does it work on mobile?',
    a: 'Yes. The interface is fully responsive and works on desktop, laptop, tablet and Android browsers.',
  },
  {
    q: 'Can I use it for any subject?',
    a: 'Absolutely. The AI tutor, planner and quiz generator work with any subject or exam you enter.',
  },
]

function LandingPage({ onStart, onPrivacy, onTerms }: LandingPageProps) {
  return (
    <div className="relative h-screen overflow-y-auto bg-[#080B18] text-[#EAF0FF]">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-40 top-0 h-[600px] w-[600px] rounded-full bg-[#8055FF]/20 blur-[140px] animate-[drift_12s_ease-in-out_infinite]" />
        <div className="absolute -right-40 top-1/3 h-[500px] w-[500px] rounded-full bg-[#20D9FF]/15 blur-[140px] animate-[drift_14s_ease-in-out_infinite_reverse]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(128,85,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(128,85,255,0.6) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Nav */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8055FF] via-[#B18CFF] to-[#20D9FF] text-base font-black text-[#080B18] shadow-[0_0_24px_rgba(128,85,255,0.6)]">
            N
          </div>
          <span className="font-display text-lg font-extrabold tracking-tight text-white">
            NEXUS ONE
          </span>
        </div>

        <div className="hidden items-center gap-8 text-sm text-white/70 md:flex">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#how" className="hover:text-white">How it works</a>
          <a href="#testimonials" className="hover:text-white">Testimonials</a>
          <a href="#faq" className="hover:text-white">FAQ</a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onStart}
            className="rounded-full border border-[#8055FF]/40 bg-[#8055FF]/10 px-4 py-2 text-sm font-semibold text-[#B18CFF] transition hover:border-[#20D9FF]/60 hover:bg-[#20D9FF]/10"
          >
            Sign In
          </button>
          <button onClick={onStart} className="nx-btn-solid rounded-full">
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 pt-12 pb-24 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="nx-pill mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-[#20D9FF] shadow-[0_0_8px_#20D9FF]" />
            AI EDUCATION & PRODUCTIVITY PLATFORM
          </div>
          <h1 className="font-display text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-6xl">
            Your Future.{' '}
            <span className="nx-gradient-text">Your Intelligence.</span>{' '}
            Your Nexus.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-white/70">
            One intelligent ecosystem to learn smarter, work faster and achieve
            more — powered by AI, built for students.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button onClick={onStart} className="nx-btn-solid px-6 py-3 text-sm">
              Start Learning →
            </button>
            <a
              href="#features"
              className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white/80 backdrop-blur transition hover:border-[#20D9FF]/40 hover:text-white"
            >
              Explore Features
            </a>
          </div>

          <div className="mt-10 flex items-center gap-6 text-xs text-white/40">
            <span>✓ 7 AI modules</span>
            <span>✓ OTP-secured login</span>
            <span>✓ Works on any device</span>
          </div>
        </motion.div>

        {/* 3D floating glass scene */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative mx-auto h-[420px] w-full max-w-md"
        >
          <div className="absolute left-1/2 top-1/2 flex h-44 w-44 -translate-x-1/2 -translate-y-1/2 items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#8055FF]/40 to-[#20D9FF]/30 blur-2xl" />
            <div className="absolute inset-0 rounded-full border border-dashed border-[#8055FF]/40 animate-[spinSlow_20s_linear_infinite]" />
            <div className="absolute inset-6 rounded-full border border-[#20D9FF]/30 animate-[spinSlow_14s_linear_infinite_reverse]" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8055FF] via-[#B18CFF] to-[#20D9FF] text-2xl font-black text-[#080B18] shadow-[0_0_50px_rgba(128,85,255,0.9)]">
              AI
            </div>
          </div>

          <div className="nx-float left-0 top-6 w-40" style={{ animationDelay: '0.4s' }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#20D9FF]">
              Study Plan
            </p>
            <p className="mt-1 text-xs font-semibold text-white">
              Day 1: OSI Model
            </p>
            <p className="text-[11px] text-white/50">Day 2: TCP/UDP</p>
          </div>

          <div className="nx-float right-0 top-16 w-40" style={{ animationDelay: '1.2s' }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#B18CFF]">
              Quiz Score
            </p>
            <p className="mt-1 text-2xl font-black text-white">4 / 5</p>
            <p className="text-[11px] text-white/50">Computer Networks</p>
          </div>

          <div className="nx-float bottom-6 left-6 w-44" style={{ animationDelay: '2s' }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#20D9FF]">
              Focus Streak
            </p>
            <p className="mt-1 text-2xl font-black text-white">7 days 🔥</p>
            <p className="text-[11px] text-white/50">Daily study habit</p>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#20D9FF]">
            Platform
          </p>
          <h2 className="font-display mt-3 text-4xl font-black text-white">
            Everything a student needs. One ecosystem.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-white/60">
            Seven connected AI modules for learning, planning, focus and growth.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="nx-panel">
              <div className="nx-panel-glow" />
              <p className="relative text-3xl">{f.icon}</p>
              <h3 className="relative mt-3 text-base font-bold text-white">
                {f.title}
              </h3>
              <p className="relative mt-1 text-sm leading-relaxed text-white/60">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#B18CFF]">
            How it works
          </p>
          <h2 className="font-display mt-3 text-4xl font-black text-white">
            Three steps to a smarter study system.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="nx-panel">
              <p className="font-display text-4xl font-black text-[#8055FF]/60">
                {s.n}
              </p>
              <h3 className="mt-2 text-base font-bold text-white">{s.title}</h3>
              <p className="mt-1 text-sm text-white/60">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#20D9FF]">
            Testimonials
          </p>
          <h2 className="font-display mt-3 text-4xl font-black text-white">
            Built for students who want more.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="nx-panel">
              <p className="text-sm leading-relaxed text-white/80">"{t.text}"</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#8055FF] to-[#20D9FF] text-xs font-bold text-[#080B18]">
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-[11px] text-white/50">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="relative z-10 mx-auto max-w-3xl px-6 py-20">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#B18CFF]">
            FAQ
          </p>
          <h2 className="font-display mt-3 text-4xl font-black text-white">
            Common questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((f) => (
            <div key={f.q} className="nx-panel">
              <p className="text-sm font-bold text-white">{f.q}</p>
              <p className="mt-2 text-sm text-white/60">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA + Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#080B18]/80 px-6 py-14 backdrop-blur">
        <div className="mx-auto max-w-7xl text-center">
          <h2 className="font-display text-3xl font-black text-white">
            Ready to build your future?
          </h2>
          <p className="mt-2 text-sm text-white/60">
            Join Nexus One and start learning smarter today.
          </p>
          <button onClick={onStart} className="nx-btn-solid mx-auto mt-6 px-8 py-3">
            Get Started Free
          </button>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-white/40">
            <span>© 2026 NEXUS ONE</span>
            <button onClick={onStart} className="hover:text-white">
              Get Started
            </button>
            <button onClick={onPrivacy} className="hover:text-white">
              Privacy
            </button>
            <button onClick={onTerms} className="hover:text-white">
              Terms
            </button>
            <a href="mailto:manojdurgale2005@gmail.com" className="hover:text-white">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage