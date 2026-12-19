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
    <aside className="w-56 shrink-0 border-r border-white/10 bg-white/5 p-4 backdrop-blur-xl">
      <div className="mb-6 px-2">
        <h1 className="text-xl font-bold text-purple-300">NEXUS ONE</h1>
        <p className="text-xs text-purple-200/60">Universal AI Ecosystem</p>
      </div>

      <nav className="flex flex-col gap-1">
        {menu.map((item) => (
          <button
            key={item.label}
            onClick={() => onSelect(item.label)}
            className={
              'flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition ' +
              (active === item.label
                ? 'bg-purple-600/40 text-white ring-1 ring-purple-400/60'
                : 'text-purple-100/70 hover:bg-white/10')
            }
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar