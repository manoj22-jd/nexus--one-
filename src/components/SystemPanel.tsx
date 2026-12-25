import { useEffect, useState } from 'react'
import { authHeaders, jsonAuthHeaders } from '../utils/api'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function SystemPanel() {
  const [diag, setDiag] = useState<any>(null)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    try {
      const r = await fetch(`${API_BASE}/api/v1/system/diagnostics`, {
        headers: authHeaders(),
      })
      if (r.ok) setDiag(await r.json())
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    load()
    const t = setInterval(load, 5000)
    return () => clearInterval(t)
  }, [])

  async function downloadBackup() {
    setBusy(true)
    setStatus('')
    try {
      const r = await fetch(`${API_BASE}/api/v1/system/backup`, {
        headers: authHeaders(),
      })
      if (!r.ok) throw new Error('Backup failed')
      const data = await r.json()
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'nexus-one-backup.json'
      a.click()
      URL.revokeObjectURL(url)
      setStatus('Backup downloaded.')
    } catch {
      setStatus('Could not download backup.')
    } finally {
      setBusy(false)
    }
  }

  async function restoreBackup(file: File | null) {
    if (!file) return
    setBusy(true)
    setStatus('')
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const r = await fetch(`${API_BASE}/api/v1/system/restore`, {
        method: 'POST',
        headers: jsonAuthHeaders(),
        body: JSON.stringify({
          tasks: parsed.tasks || [],
          notes: parsed.notes || [],
          exams: parsed.exams || [],
        }),
      })
      if (!r.ok) throw new Error('Restore failed')
      setStatus('Backup restored.')
      load()
    } catch {
      setStatus('Could not restore backup. Check the file format.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="nx-panel">
      <div className="nx-panel-glow" />
      <h3 className="nx-label relative mb-4">SYSTEM DIAGNOSTICS</h3>

      {diag && (
        <div className="relative grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
          <div className="border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/70">
              Uptime
            </p>
            <p className="mt-1 text-base font-bold text-[#f5e6c8]">
              {diag.uptime_seconds}s
            </p>
          </div>
          <div className="border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/70">
              DB Size
            </p>
            <p className="mt-1 text-base font-bold text-[#f5e6c8]">
              {diag.db_size_kb} KB
            </p>
          </div>
          <div className="border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/70">
              Total Users
            </p>
            <p className="mt-1 text-base font-bold text-[#f5e6c8]">
              {diag.total_users}
            </p>
          </div>
          <div className="border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/70">
              Your Tasks
            </p>
            <p className="mt-1 text-base font-bold text-[#f5e6c8]">
              {diag.your_data.tasks}
            </p>
          </div>
          <div className="border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/70">
              Your Notes
            </p>
            <p className="mt-1 text-base font-bold text-[#f5e6c8]">
              {diag.your_data.notes}
            </p>
          </div>
          <div className="border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/70">
              Your Docs
            </p>
            <p className="mt-1 text-base font-bold text-[#f5e6c8]">
              {diag.your_data.documents}
            </p>
          </div>
          <div className="border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/70">
              AI Model
            </p>
            <p className="mt-1 text-xs font-bold text-[#f5e6c8]">
              {diag.ai.model}
            </p>
          </div>
          <div className="border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/70">
              AI Configured
            </p>
            <p className="mt-1 text-xs font-bold text-[#f5e6c8]">
              {diag.ai.configured ? 'Yes' : 'No'}
            </p>
          </div>
          <div className="border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/70">
              Rate Limit
            </p>
            <p className="mt-1 text-xs font-bold text-[#f5e6c8]">
              {diag.rate_limit.requests}/{diag.rate_limit.window_seconds}s
            </p>
          </div>
        </div>
      )}

      <div className="relative mt-5 flex flex-wrap gap-3">
        <button
          onClick={downloadBackup}
          disabled={busy}
          className="nx-btn-solid"
        >
          Download backup (JSON)
        </button>
        <label className="nx-btn cursor-pointer">
          Restore backup
          <input
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => restoreBackup(e.target.files?.[0] || null)}
          />
        </label>
      </div>

      {status !== '' && (
        <p className="relative mt-3 border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-2 text-xs text-[#f5e6c8]">
          {status}
        </p>
      )}
    </section>
  )
}

export default SystemPanel