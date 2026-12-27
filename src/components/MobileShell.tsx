import { useState } from 'react'

type MobileShellProps = {
  active: string
  onSelect: (label: string) => void
  onSignOut: () => void
  userName: string
  children: React.ReactNode
}

const tabs = [
  { icon: '🏠', label: 'Home' },
  { icon: '✦', label: 'NEXUS' },
  { icon: '🗂️', label: 'LIFE OS' },
  { icon: '🎓', label: 'SKILLVERSE' },
  { icon: '⚙️', label: 'Settings' },
]

const drawerItems = [
  { icon: '🌍', label: 'WORLD BRAIN' },
  { icon: '👁️', label: 'SEE AI' },
  { icon: '🎙️', label: 'ZERO APP' },
  { icon: '🤝', label: 'HUMAN CONNECT' },
  { icon: '🧬', label: 'DNA ENGINE' },
  { icon: '📜', label: 'IP REGISTRY' },
  { icon: '💳', label: 'Billing' },
  { icon: '🛡️', label: 'Security' },
]

function MobileShell({ active, onSelect, onSignOut, userName, children }: MobileShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const initial = userName.trim() === '' ? '?' : userName.trim()[0].toUpperCase()

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#080B18] text-[#EAF0FF]">
      <header className="flex items-center justify-between border-b border-[#8055FF]/20 bg-[#0B0E1E]/90 px-4 py-3 backdrop-blur-xl">
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8055FF]/30 bg-white/5 text-lg text-white"
          aria-label="Menu"
        >
          ☰
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#8055FF] to-[#A78BFA] text-sm font-black text-white">
            N
          </div>
          <span className="text-base font-extrabold tracking-tight text-white">
            Nexus One
          </span>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#8055FF] to-[#A78BFA] text-sm font-bold text-white">
          {initial}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pb-24 pt-4">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-20 flex border-t border-[#8055FF]/20 bg-[#0B0E1E]/95 backdrop-blur-xl">
        {tabs.map((t) => {
          const isActive = active === t.label
          return (
            <button
              key={t.label}
              onClick={() => {
                onSelect(t.label)
                setDrawerOpen(false)
              }}
              className={
                'relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold transition ' +
                (isActive ? 'text-[#A78BFA]' : 'text-white/50')
              }
            >
              <span className="text-lg">{t.icon}</span>
              <span>{t.label}</span>
              {isActive && (
                <span className="absolute bottom-0 h-1 w-6 rounded-full bg-[#8055FF]" />
              )}
            </button>
          )
        })}
      </nav>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex" onClick={() => setDrawerOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside
            className="relative z-10 flex h-full w-72 flex-col border-r border-[#8055FF]/25 bg-[#0B0E1E] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8055FF] to-[#A78BFA] text-base font-black text-white">
                N
              </div>
              <div>
                <p className="text-sm font-extrabold text-white">Nexus One</p>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9D8CFF]">
                  AI Study Platform
                </p>
              </div>
            </div>

            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
              {drawerItems.map((item) => {
                const isActive = active === item.label
                return (
                  <button
                    key={item.label}
                    onClick={() => {
                      onSelect(item.label)
                      setDrawerOpen(false)
                    }}
                    className={
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ' +
                      (isActive
                        ? 'bg-gradient-to-r from-[#8055FF] to-[#A78BFA] text-white'
                        : 'text-white/70 hover:bg-white/5')
                    }
                  >
                    <span className="text-base">{item.icon}</span>
                    <span className="font-semibold">{item.label}</span>
                  </button>
                )
              })}
            </nav>

            <button
              onClick={onSignOut}
              className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-300"
            >
              Sign out
            </button>
          </aside>
        </div>
      )}
    </div>
  )
}

export default MobileShell