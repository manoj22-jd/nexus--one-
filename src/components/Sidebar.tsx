const menu = [
  { id: '01', icon: '◈', label: 'Home' },
  { id: '02', icon: '◇', label: 'NEXUS' },
  { id: '03', icon: '▤', label: 'LIFE OS' },
  { id: '04', icon: '◎', label: 'WORLD BRAIN' },
  { id: '05', icon: '◉', label: 'SEE AI' },
  { id: '06', icon: '❖', label: 'SKILLVERSE' },
  { id: '07', icon: '◌', label: 'ZERO APP' },
  { id: '08', icon: '⬡', label: 'HUMAN CONNECT' },
  { id: '09', icon: '◫', label: 'Security' },
  { id: '10', icon: '⚙', label: 'Settings' },
]

type SidebarProps = {
  active: string
  onSelect: (label: string) => void
}

function Sidebar({ active, onSelect }: SidebarProps) {
  return (
    <aside className="relative flex w-64 shrink-0 flex-col border-r border-[#d4af37]/20 bg-[#070604] p-4">
      <div className="mb-4 flex items-center justify-between border-b border-[#d4af37]/15 pb-3">
        <span className="text-[9px] tracking-[0.26em] text-[#d4af37]/60">
          EXECUTIVE // NEXUS-01
        </span>
        <span className="flex items-center gap-1.5 text-[9px] tracking-widest text-[#d4af37]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#d4af37] animate-pulse" />
          LIVE
        </span>
      </div>

      <div className="mb-6 flex items-center gap-3 px-1">
        <div className="relative flex h-11 w-11 items-center justify-center">
          <span className="absolute inset-0 rounded-full border border-dashed border-[#d4af37]/40 animate-[orbitSlow_16s_linear_infinite]" />
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#f5e6c8] via-[#d4af37] to-[#8a6505] font-display text-sm font-black text-[#070604] animate-[pulseGold_4s_ease-in-out_infinite]">
            N
          </span>
        </div>
        <div>
          <h1 className="font-display text-lg font-bold tracking-wider text-[#f5e6c8]">
            NEXUS <span className="text-[#d4af37]">ONE</span>
          </h1>
          <p className="text-[9px] tracking-[0.22em] text-[#d4af37]/55">
            PRIVATE ECOSYSTEM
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
                'group relative flex items-center gap-3 px-3 py-2.5 text-left text-xs transition-all ' +
                (isActive
                  ? 'border-l-2 border-[#d4af37] bg-gradient-to-r from-[#d4af37]/18 to-transparent text-[#fff3c4]'
                  : 'border-l-2 border-transparent text-[#e6dcc5]/45 hover:bg-[#d4af37]/5 hover:text-[#f5e6c8]')
              }
            >
              <span className="text-[10px] tracking-widest text-[#d4af37]/50 group-hover:text-[#d4af37]">
                {item.id}
              </span>
              <span className={isActive ? 'text-[#d4af37]' : 'text-[#d4af37]/60'}>
                {item.icon}
              </span>
              <span className="font-semibold tracking-[0.1em] uppercase">
                {item.label}
              </span>
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#d4af37] shadow-[0_0_8px_#d4af37]" />
              )}
            </button>
          )
        })}
      </nav>

      <div className="mt-4 border-t border-[#d4af37]/15 pt-3">
        <div className="flex justify-between text-[9px] tracking-[0.18em] text-[#d4af37]/45">
          <span>7 MODULES</span>
          <span>LOCKED</span>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden bg-white/5">
          <div className="h-full w-[85%] bg-gradient-to-r from-[#b8860b] via-[#d4af37] to-[#fff3c4]" />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar