import { useEffect, useState } from 'react'

type Status = 'ok' | 'warn' | 'todo'

type Row = {
  label: string
  value: string
  status: Status
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function storageWorks() {
  try {
    localStorage.setItem('nexus-one-test', '1')
    localStorage.removeItem('nexus-one-test')
    return true
  } catch {
    return false
  }
}

function SecurityCard() {
  const [rows, setRows] = useState<Row[]>([])

  useEffect(() => {
    const secure = window.isSecureContext
    const storage = storageWorks()

    const base: Row[] = [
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
        label: 'Account sign-in',
        value: 'Built. Passwords stored as Argon2 hashes, never plain text.',
        status: 'ok',
      },
      {
        label: 'Wrong-password limit',
        value: 'Built. 5 wrong tries lock that email for 5 minutes.',
        status: 'ok',
      },
    ]

    const token = sessionStorage.getItem('nexus-one-token')
    if (!token) {
      setRows([
        ...base,
        { label: 'Per-account data separation', value: 'Sign in to check', status: 'todo' },
        { label: 'Two-step verification', value: 'Sign in to check', status: 'todo' },
        { label: 'Encryption of saved data', value: 'Sign in to check', status: 'todo' },
      ])
      return
    }

    fetch(`${API_BASE}/api/v1/security/status`, {
      headers: { Authorization: 'Bearer ' + token },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        setRows([
          ...base,
          {
            label: 'Per-account data separation',
            value: data.details.per_account_separation,
            status: data.per_account_separation ? 'ok' : 'todo',
          },
          {
            label: 'Two-step verification',
            value: data.details.two_step_verification,
            status: data.two_step_verification ? 'ok' : 'todo',
          },
          {
            label: 'Encryption of saved data',
            value: data.details.encryption_at_rest,
            status: data.encryption_at_rest ? 'ok' : 'todo',
          },
        ])
      })
      .catch(() => {
        setRows([
          ...base,
          { label: 'Per-account data separation', value: 'Backend unreachable', status: 'warn' },
          { label: 'Two-step verification', value: 'Backend unreachable', status: 'warn' },
          { label: 'Encryption of saved data', value: 'Backend unreachable', status: 'warn' },
        ])
      })
  }, [])

  const badge: Record<Status, string> = {
    ok: 'border-[#00f5d4]/40 bg-[#00f5d4]/10 text-[#00f5d4]',
    warn: 'border-rose-400/40 bg-rose-500/10 text-rose-300',
    todo: 'border-[#ffb703]/40 bg-[#ffb703]/10 text-[#ffb703]',
  }

  const badgeText: Record<Status, string> = {
    ok: 'OK',
    warn: 'Check',
    todo: 'Todo',
  }

  return (
    <section className="nx-panel">
      <div className="nx-panel-glow" />

      <h3 className="nx-label relative mb-4">SECURITY STATUS</h3>

      <ul className="relative space-y-2">
        {rows.map((r) => (
          <li
            key={r.label}
            className="flex items-center gap-3 border border-white/5 bg-white/[0.02] px-3 py-2.5 transition hover:border-[#00f5d4]/30"
          >
            <div className="flex-1">
              <p className="text-xs font-semibold text-white">{r.label}</p>
              <p className="text-[11px] text-teal-200/60">{r.value}</p>
            </div>
            <span
              className={
                'border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ' +
                badge[r.status]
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