const menu = [
  { icon: '🏠', label: 'Home', accent: 'from-violet-500 to-fuchsia-500' },
  { icon: '🧠', label: 'NEXUS', accent: 'from-purple-500 to-pink-500' },
  { icon: '🗂️', label: 'LIFE OS', accent: 'from-blue-500 to-cyan-500' },
  { icon: '🌍', label: 'WORLD BRAIN', accent: 'from-teal-500 to-emerald-500' },
  { icon: '👁️', label: 'SEE AI', accent: 'from-amber-500 to-orange-500' },
  { icon: '🎓', label: 'SKILLVERSE', accent: 'from-rose-500 to-pink-500' },
  { icon: '🎙️', label: 'ZERO APP', accent: 'from-indigo-500 to-purple-500' },
  { icon: '🤝', label: 'HUMAN CONNECT', accent: 'from-fuchsia-500 to-rose-500' },
  { icon: '🛡️', label: 'Security', accent: 'from-emerald-500 to-teal-500' },
  { icon: '⚙️', label: 'Settings', accent: 'from-slate-500 to-zinc-500' },
]

type SidebarProps = {
  active: string
  onSelect: (label: string) => void
}

function Sidebar({ active, onSelect }: SidebarProps) {
  return (
    <aside className="relative flex w-60 shrink-0 flex-col border-r border-white/10 bg-gradient-to-b from-[#0c0620] via-[#08041a] to-[#05020d] p-4 backdrop-blur-2xl">
      {/* logo */}
      <div className="mb-6 flex items-center gap-3 px-2">
        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-lg font-black shadow-[0_0_28px_rgba(168,85,247,0.65)]">
          N
          <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-400/40 to-transparent opacity-60" />
        </div>
        <div>
          <h1 className="nx-gradient-text text-lg font-black tracking-tight">
            NEXUS ONE
          </h1>
          <p className="text-[10px] tracking-[0.2em] text-purple-300/50">
            AI ECOSYSTEM
          </p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {menu.map((item) => {
          const isActive = active === item.label
          return (
            <button
              key={item.label}
              onClick={() => onSelect(item.label)}
              className={
                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-all duration-200 ' +
                (isActive
                  ? 'bg-gradient-to-r from-violet-600/40 via-fuchsia-600/25 to-transparent text-white shadow-[inset_0_0_0_1px_rgba(168,85,247,0.5)]'
                  : 'text-purple-100/55 hover:bg-white/[0.05] hover:text-white')
              }
            >
              {isActive && (
                <span
                  className={
                    'absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b shadow-[0_0_12px_rgba(168,85,247,0.9)] ' +
                    item.accent
                  }
                />
              )}
              <span
                className={
                  'text-base transition-transform duration-200 ' +
                  (isActive ? 'scale-110' : 'group-hover:scale-110')
                }
              >
                {item.icon}
              </span>
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="mt-4 rounded-2xl border border-white/10 bg-gradient-to-br from-violet-600/15 to-transparent p-3">
        <p className="text-[11px] font-semibold text-purple-200">NEXUS ONE</p>
        <p className="mt-0.5 text-[10px] text-purple-300/50">
          v1.0 · Local & private
        </p>
      </div>
    </aside>
  )
}

export default Sidebar