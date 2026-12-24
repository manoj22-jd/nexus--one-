type TopBarProps = {
  search: string
  onSearch: (value: string) => void
  userName: string
  userEmail: string
  onSignOut: () => void
}

function TopBar({ search, onSearch, userName, userEmail, onSignOut }: TopBarProps) {
  const initial = userName.trim() === '' ? '?' : userName.trim()[0].toUpperCase()

  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-white/10 bg-[#0a0518]/70 px-6 py-3 backdrop-blur-2xl">
      <div className="relative w-full max-w-md">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-purple-200/40">
          ⌕
        </span>
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search anything... (notes, research, quizzes)"
          className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-9 pr-4 text-sm text-white placeholder-purple-200/30 outline-none transition-all duration-200 focus:border-purple-400/60 focus:bg-white/[0.07] focus:shadow-[0_0_0_4px_rgba(168,85,247,0.12)]"
        />
      </div>

      <div className="ml-auto flex items-center gap-2 text-xs">
        <span className="flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-emerald-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          AI Online
        </span>
        <span className="hidden rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-amber-200 sm:inline">
          🔒 Private
        </span>
        <span className="hidden rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1.5 text-sky-200 lg:inline">
          🛡️ Secure
        </span>

        <div className="ml-2 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 text-sm font-bold text-white shadow-[0_0_16px_rgba(168,85,247,0.6)]">
            {initial}
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-semibold text-white">{userName}</p>
            <p className="text-[10px] text-purple-200/50">{userEmail}</p>
          </div>
        </div>

        <button
          onClick={onSignOut}
          className="ml-1 rounded-xl border border-white/10 px-3 py-2 text-xs text-purple-200/70 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-200"
        >
          Sign out
        </button>
      </div>
    </header>
  )
}

export default TopBar