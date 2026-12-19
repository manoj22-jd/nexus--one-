type Status = 'ok' | 'warn' | 'todo'

type Row = {
  label: string
  value: string
  status: Status
}

function storageWorks() {
  try {
    localStorage.setItem('nexus-one-test', '1')
    localStorage.removeItem('nexus-one-test')
    return true
  } catch {
    return false
  }
}

function getRows(): Row[] {
  const secure = window.isSecureContext
  const storage = storageWorks()

  return [
    {
      label: 'Connection',
      value: secure
        ? 'Secure context (HTTPS or localhost)'
        : 'Not secure (plain HTTP)',
      status: secure ? 'ok' : 'warn',
    },
    {
      label: 'Local storage',
      value: storage ? 'Working in this browser' : 'Blocked by the browser',
      status: storage ? 'ok' : 'warn',
    },
    {
      label: 'Where your data is kept',
      value: 'This browser only. Nothing is sent to a server.',
      status: 'ok',
    },
    {
      label: 'Account sign-in',
      value: 'Not built yet',
      status: 'todo',
    },
    {
      label: 'Two-step verification',
      value: 'Not built yet',
      status: 'todo',
    },
    {
      label: 'Encryption of saved data',
      value: 'Not built yet. Saved data is not encrypted.',
      status: 'todo',
    },
  ]
}

const badge: Record<Status, string> = {
  ok: 'bg-green-500/20 text-green-300',
  warn: 'bg-red-500/20 text-red-300',
  todo: 'bg-yellow-400/10 text-yellow-200',
}

const badgeText: Record<Status, string> = {
  ok: 'OK',
  warn: 'Check',
  todo: 'Todo',
}

function SecurityCard() {
  const rows = getRows()

  return (
    <section className="rounded-2xl border border-purple-400/20 bg-white/5 p-5 backdrop-blur-xl">
      <h3 className="mb-4 text-lg font-semibold text-purple-100">
        🛡️ Security Status
      </h3>

      <ul className="space-y-2">
        {rows.map((r) => (
          <li
            key={r.label}
            className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2"
          >
            <div className="flex-1">
              <p className="text-sm font-medium text-white">{r.label}</p>
              <p className="text-xs text-purple-200/60">{r.value}</p>
            </div>
            <span
              className={
                'rounded-full px-3 py-1 text-xs font-semibold ' + badge[r.status]
              }
            >
              {badgeText[r.status]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default SecurityCard