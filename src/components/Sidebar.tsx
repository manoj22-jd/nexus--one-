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
    <aside className="relative flex w-64 shrink-0 flex-col border-r border-[#00f5d4]/20 bg-[#04020b]/90 p-4 backdrop-blur-xl">
      {/* Top telemetry strip */}
      <div className="mb-4 flex items-center justify-between border-b border-[#00f5d4]/15 pb-3">
        <span className="text-[9px] tracking-[0.25em] text-[#00f5d4]/60">
          SYS // NEXUS-01
        </span>
        <span className="flex items-center gap-1.5 text-[9px] tracking-widest text-emerald-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00f5d4]" />
          LIVE
        </span>
      </div>

      {/* Brand block */}
      <div className="mb-6 flex items-center gap-3 px-1">
        <div className="relative flex h-12 w-12 items-center justify-center">
          <span className="absolute inset-0 rounded-full border border-dashed border-[#00f5d4]/40 animate-[orbitSlow_14s_linear_infinite]" />
          <span className="absolute inset-1.5 rounded-full border border-[#ffb703]/30" />
          <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#00f5d4] to-[#ffb703] text-xs font-black text-[#05030c] animate-[pulseCore_4s_ease-in-out_infinite]">
            N
          </span>
        </div>
        <div>
          <h1 className="text-base font-black tracking-[0.12em] text-white">
            NEXUS<span className="text-[#00f5d4]">ONE</span>
          </h1>
          <p className="text-[9px] tracking-[0.22em] text-[#00f5d4]/50">
            NEURAL ECOSYSTEM
          </p>
        </div>
      </div>

      {/* Nav nodes */}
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
                  ? 'border-l-2 border-[#00f5d4] bg-gradient-to-r from-[#00f5d4]/15 to-transparent text-white'
                  : 'border-l-2 border-transparent text-teal-100/50 hover:bg-[#00f5d4]/5 hover:text-white')
              }
            >
              <span className="text-[10px] tracking-widest text-[#00f5d4]/50 group-hover:text-[#00f5d4]">
                {item.id}
              </span>
              <span className={isActive ? 'text-[#ffb703]' : 'text-[#00f5d4]/70'}>
                {item.icon}
              </span>
              <span className="font-semibold tracking-[0.08em] uppercase">
                {item.label}
              </span>
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#ffb703] shadow-[0_0_8px_#ffb703]" />
              )}
            </button>
          )
        })}
      </nav>

      {/* Footer telemetry */}
      <div className="mt-4 border-t border-[#00f5d4]/15 pt-3">
        <div className="flex justify-between text-[9px] tracking-[0.18em] text-[#00f5d4]/45">
          <span>MODULES 07</span>
          <span>LOCKED</span>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden bg-white/5">
          <div className="h-full w-[85%] bg-gradient-to-r from-[#00f5d4] to-[#ffb703]" />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar