type TopBarProps = {
  search: string
  onSearch: (value: string) => void
  userName?: string
  userEmail?: string
  onSignOut?: () => void
}

function TopBar({ search, onSearch, userName, userEmail, onSignOut }: TopBarProps) {
  const name = userName && userName !== '' ? userName : 'Guest'
  const initial = name.charAt(0).toUpperCase()

  return (
    <header className="flex items-center gap-4 border-b border-white/10 bg-white/5 px-6 py-3 backdrop-blur-xl">
      <input
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search anything... (e.g., notes, research, quizzes)"
        className="w-full max-w-md rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder-purple-200/40 outline-none focus:border-purple-400/60"
      />

      <div className="ml-auto flex items-center gap-3 text-xs">
        <span className="flex items-center gap-2 rounded-full border border-green-400/30 bg-green-400/10 px-3 py-1.5 text-green-300">
          <span className="h-2 w-2 rounded-full bg-green-400" />
          AI Online
        </span>
        <span className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1.5 text-yellow-200">
          🔒 Private Mode
        </span>
        <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-3 py-1.5 text-blue-200">
          🛡️ Secure
        </span>

        <div className="ml-2 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600 text-sm font-bold">
            {initial}
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold">{name}</p>
            <p className="max-w-[160px] truncate text-[10px] text-purple-200/60">
              {userEmail && userEmail !== '' ? userEmail : 'Not signed in'}
            </p>
          </div>
        </div>

        {onSignOut && (
          <button
            onClick={onSignOut}
            className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-purple-100 transition hover:bg-white/10"
          >
            Sign out
          </button>
        )}
      </div>
    </header>
  )
}

export default TopBar