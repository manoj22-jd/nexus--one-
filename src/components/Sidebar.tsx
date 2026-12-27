const menu = [
  { icon: '🏠', label: 'Home', sub: 'Overview and analytics' },
  { icon: '✦', label: 'NEXUS', sub: 'AI assistant workspace' },
  { icon: '🗂️', label: 'LIFE OS', sub: 'Tasks, notes, exams' },
  { icon: '🌍', label: 'WORLD BRAIN', sub: 'AI research with sources' },
  { icon: '👁️', label: 'SEE AI', sub: 'Understand images & docs' },
  { icon: '🎓', label: 'SKILLVERSE', sub: 'Study plan & quizzes' },
  { icon: '🎙️', label: 'ZERO APP', sub: 'Voice assistant' },
  { icon: '🤝', label: 'HUMAN CONNECT', sub: 'Mentor & teammate match' },
  { icon: '🧬', label: 'DNA ENGINE', sub: 'Learning profile & AI analysis' },
  { icon: '📜', label: 'IP REGISTRY', sub: 'Projects & achievements' },
  { icon: '💳', label: 'Billing', sub: 'Plans & payment' },
  { icon: '🛡️', label: 'Security', sub: 'Privacy and account security' },
  { icon: '⚙️', label: 'Settings', sub: 'Preferences and app controls' },
]

type SidebarProps = {
  active: string
  onSelect: (label: string) => void
}

function Sidebar({ active, onSelect }: SidebarProps) {
  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-[#8055FF]/15 bg-[#0B0E1E]/70 p-4 backdrop-blur-xl">
      <div className="mb-6 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8055FF] to-[#A78BFA] text-base font-black text-white shadow-[0_0_20px_rgba(128,85,255,0.6)]">
          N
        </div>
        <div>
          <h1 className="text-base font-extrabold tracking-tight text-white">
            Nexus One
          </h1>
          <p className="text-[10px] font-medium uppercase tracking-widest text-[#9D8CFF]">
            AI Study Platform
          </p>
        </div>
      </div>

      <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
        Navigation
      </p>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {menu.map((item) => {
          const isActive = active === item.label
          return (
            <button
              key={item.label}
              onClick={() => onSelect(item.label)}
              className={
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ' +
                (isActive
                  ? 'bg-gradient-to-r from-[#8055FF] to-[#A78BFA] text-white shadow-[0_8px_24px_-8px_rgba(128,85,255,0.8)]'
                  : 'text-white/60 hover:bg-white/[0.04] hover:text-white')
              }
            >
              <span
                className={
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base ' +
                  (isActive ? 'bg-white/20' : 'bg-white/[0.04]')
                }
              >
                {item.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {item.label}
                </span>
                <span
                  className={
                    'block truncate text-[10px] ' +
                    (isActive ? 'text-white/75' : 'text-white/35')
                  }
                >
                  {item.sub}
                </span>
              </span>
            </button>
          )
        })}
      </nav>

      <div className="mt-4 rounded-xl border border-[#8055FF]/20 bg-[#141833]/70 p-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#8055FF] to-[#A78BFA] text-xs font-bold text-white">
            M
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">Manoj</p>
            <p className="truncate text-[10px] text-white/45">Signed in</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar