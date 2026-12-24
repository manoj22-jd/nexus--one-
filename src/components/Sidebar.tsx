const menu = [
  { icon: '🏠', label: 'Home' },
  { icon: '🧠', label: 'NEXUS' },
  { icon: '🗂️', label: 'LIFE OS' },
  { icon: '🌍', label: 'WORLD BRAIN' },
  { icon: '👁️', label: 'SEE AI' },
  { icon: '🎓', label: 'SKILLVERSE' },
  { icon: '🎙️', label: 'ZERO APP' },
  { icon: '🤝', label: 'HUMAN CONNECT' },
  { icon: '🛡️', label: 'Security' },
  { icon: '⚙️', label: 'Settings' },
]

type SidebarProps = {
  active: string
  onSelect: (label: string) => void
}

function Sidebar({ active, onSelect }: SidebarProps) {
  return (
    <aside className="relative flex w-60 shrink-0 flex-col border-r border-white/10 bg-gradient-to-b from-white/[0.06] to-transparent p-4 backdrop-blur-2xl">
      <div className="mb-6 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-indigo-500 text-lg font-black shadow-[0_0_24px_rgba(168,85,247,0.55)]">
          N
        </div>
        <div>
          <h1 className="bg-gradient-to-r from-white to-purple-200 bg-clip-text text-lg font-black tracking-tight text-transparent">
            NEXUS ONE
          </h1>
          <p className="text-[10px] tracking-[0.2em] text-purple-200/50">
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
                  ? 'bg-gradient-to-r from-purple-600/40 to-fuchsia-600/20 text-white shadow-[inset_0_0_0_1px_rgba(168,85,247,0.5)]'
                  : 'text-purple-100/60 hover:bg-white/[0.06] hover:text-white')
              }
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-purple-400 to-fuchsia-400 shadow-[0_0_12px_rgba(168,85,247,0.9)]" />
              )}
              <span className="text-base">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <p className="text-[11px] font-semibold text-purple-200">NEXUS ONE</p>
        <p className="mt-0.5 text-[10px] text-purple-200/50">
          v1.0 · Local & private
        </p>
      </div>
    </aside>
  )
}

export default Sidebar