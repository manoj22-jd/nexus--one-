import { useEffect, useState } from 'react'
import { authHeaders } from '../utils/api'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

type Profile = {
  id: number
  email: string | null
  name: string
  date_of_birth?: string | null
}

type Security = {
  per_account_separation: boolean
  two_step_verification: boolean
  encryption_at_rest: boolean
  details: Record<string, string>
}

type ProfileModalProps = {
  onClose: () => void
  onSignOut: () => void
}

function calcAge(dob?: string | null): string {
  if (!dob) return 'Not set'
  const birth = new Date(dob)
  if (isNaN(birth.getTime())) return 'Not set'
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return `${age} years`
}

function ProfileModal({ onClose, onSignOut }: ProfileModalProps) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [security, setSecurity] = useState<Security | null>(null)
  const [counts, setCounts] = useState({ tasks: 0, notes: 0, exams: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = sessionStorage.getItem('nexus-one-token')
    if (!token) {
      setError('Not signed in')
      setLoading(false)
      return
    }

    Promise.all([
      fetch(`${API_BASE}/api/v1/auth/me`, { headers: authHeaders() }).then((r) =>
        r.ok ? r.json() : Promise.reject()
      ),
      fetch(`${API_BASE}/api/v1/security/status`, {
        headers: authHeaders(),
      }).then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch(`${API_BASE}/api/v1/tasks`, { headers: authHeaders() }).then((r) =>
        r.ok ? r.json() : []
      ),
      fetch(`${API_BASE}/api/v1/notes`, { headers: authHeaders() }).then((r) =>
        r.ok ? r.json() : []
      ),
      fetch(`${API_BASE}/api/v1/exams`, { headers: authHeaders() }).then((r) =>
        r.ok ? r.json() : []
      ),
    ])
      .then(([me, sec, tasks, notes, exams]) => {
        setProfile(me)
        setSecurity(sec)
        setCounts({
          tasks: Array.isArray(tasks) ? tasks.length : 0,
          notes: Array.isArray(notes) ? notes.length : 0,
          exams: Array.isArray(exams) ? exams.length : 0,
        })
      })
      .catch(() => setError('Could not load profile data'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="nx-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="nx-panel-glow" />

        <div className="relative mb-4 flex items-center justify-between">
          <h3 className="nx-label">PROFILE & PRIVACY</h3>
          <button
            onClick={onClose}
            className="border border-white/10 px-3 py-1 text-xs text-teal-200/70 hover:bg-white/10"
          >
            Close ✕
          </button>
        </div>

        {loading && (
          <p className="relative text-xs text-teal-200/60">
            Loading your details...
          </p>
        )}

        {error !== '' && (
          <p className="relative border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {error}
          </p>
        )}

        {profile && (
          <div className="relative space-y-4">
            <div className="flex items-center gap-4 border border-white/10 bg-white/[0.03] p-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#00f5d4] to-[#ffb703] text-2xl font-black text-[#05030c]">
                {profile.name.trim().charAt(0).toUpperCase() || '?'}
              </div>
              <div>
                <p className="text-lg font-bold text-white">{profile.name}</p>
                <p className="text-xs text-teal-200/60">
                  {profile.email || 'Mobile account'}
                </p>
                <p className="mt-1 text-[10px] tracking-wider text-[#00f5d4]/70">
                  USER ID #{profile.id}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[10px] tracking-widest text-teal-300/60">
                  DATE OF BIRTH
                </p>
                <p className="mt-1 text-sm text-white">
                  {profile.date_of_birth || 'Not set'}
                </p>
              </div>

              <div className="border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[10px] tracking-widest text-teal-300/60">
                  AGE
                </p>
                <p className="mt-1 text-sm text-white">
                  {calcAge(profile.date_of_birth)}
                </p>
              </div>

              <div className="border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[10px] tracking-widest text-teal-300/60">
                  YOUR DATA
                </p>
                <p className="mt-1 text-sm text-white">
                  {counts.tasks} tasks · {counts.notes} notes · {counts.exams}{' '}
                  exams
                </p>
              </div>

              <div className="border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[10px] tracking-widest text-teal-300/60">
                  SESSION STORAGE
                </p>
                <p className="mt-1 text-sm text-white">
                  JWT in sessionStorage
                </p>
              </div>
            </div>

            {security && (
              <div className="border border-white/10 bg-white/[0.02] p-4">
                <p className="mb-2 text-[10px] tracking-widest text-[#00f5d4]/70">
                  PRIVACY & SECURITY
                </p>
                <ul className="space-y-1.5 text-xs text-teal-100/80">
                  <li>
                    ✓ Per-account separation:{' '}
                    {security.per_account_separation ? 'Enabled' : 'Off'}
                  </li>
                  <li>
                    ✓ Two-step verification:{' '}
                    {security.two_step_verification ? 'Enabled' : 'Off'}
                  </li>
                  <li>
                    ✓ Encryption of saved data:{' '}
                    {security.encryption_at_rest ? 'Enabled' : 'Off'}
                  </li>
                </ul>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={onSignOut} className="nx-btn">
                SIGN OUT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProfileModal