import { useState } from 'react'
import ProfileModal from './ProfileModal'

type TopBarProps = {
  search: string
  onSearch: (value: string) => void
  userName: string
  userEmail: string
  onSignOut: () => void
}

function TopBar({ search, onSearch, userName, userEmail, onSignOut }: TopBarProps) {
  const [showProfile, setShowProfile] = useState(false)
  const initial = userName.trim() === '' ? '?' : userName.trim()[0].toUpperCase()

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-[#8055FF]/15 bg-[#0B0E1E]/90 px-6 py-3 backdrop-blur-xl">
        <div className="relative w-full max-w-md">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9D8CFF]/60">
            ⌕
          </span>
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search anything... (notes, research, quizzes)"
            className="nx-input pl-9"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[9px] font-semibold text-white/40 sm:inline">
            Ctrl K
          </span>
        </div>

        <div className="ml-auto flex items-center gap-3 text-xs">
          <span className="nx-pill">
            <span className="h-1.5 w-1.5 rounded-full bg-[#20D9FF] shadow-[0_0_8px_#20D9FF]" />
            AI Online
          </span>

          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-2 rounded-full border border-[#8055FF]/25 bg-white/[0.03] py-1 pl-1 pr-3 transition hover:border-[#9D8CFF]/60 hover:bg-[#8055FF]/10"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#8055FF] to-[#A78BFA] text-sm font-bold text-white">
              {initial}
            </div>
            <div className="hidden text-left leading-tight sm:block">
              <p className="text-sm font-semibold text-white">{userName}</p>
              <p className="text-[10px] text-white/45">{userEmail}</p>
            </div>
          </button>

          <button
            onClick={onSignOut}
            className="rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-white/60 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-300"
          >
            Sign out
          </button>
        </div>
      </header>

      {showProfile && (
        <ProfileModal
          onClose={() => setShowProfile(false)}
          onSignOut={() => {
            setShowProfile(false)
            onSignOut()
          }}
        />
      )}
    </>
  )
}

export default TopBar