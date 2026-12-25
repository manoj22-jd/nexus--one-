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
      <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-[#d4af37]/20 bg-[#070604]/90 px-6 py-3 backdrop-blur-xl">
        <div className="relative w-full max-w-md">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#d4af37]/60">
            ⌕
          </span>
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search anything... (notes, research, quizzes)"
            className="nx-input pl-9"
          />
        </div>

        <div className="ml-auto flex items-center gap-2 text-xs">
          <span className="nx-pill">AI Online</span>
          <span className="nx-pill hidden sm:inline">Private</span>
          <span className="nx-pill hidden lg:inline">Secure</span>

          <button
            onClick={() => setShowProfile(true)}
            className="ml-2 flex items-center gap-2 border border-[#d4af37]/25 bg-white/[0.03] py-1 pl-1 pr-3 transition hover:border-[#d4af37]/60 hover:bg-[#d4af37]/10"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#f5e6c8] via-[#d4af37] to-[#8a6505] text-xs font-black text-[#070604]">
              {initial}
            </div>
            <div className="hidden text-left leading-tight sm:block">
              <p className="text-sm font-semibold text-[#f5e6c8]">{userName}</p>
              <p className="text-[10px] text-[#d4af37]/60">{userEmail}</p>
            </div>
          </button>

          <button
            onClick={onSignOut}
            className="ml-1 border border-white/10 px-3 py-2 text-xs text-[#e6dcc5]/70 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200"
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