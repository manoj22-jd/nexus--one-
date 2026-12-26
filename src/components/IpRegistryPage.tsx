import { useEffect, useState } from 'react'
import { jsonAuthHeaders, authHeaders } from '../utils/api'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

type Entry = { id: number; title: string; description: string; date: string }

function IpRegistryPage({ onBack }: { onBack: () => void }) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')

  async function load() {
    const r = await fetch(`${API_BASE}/api/v1/ip`, { headers: authHeaders() })
    if (r.ok) setEntries(await r.json())
  }
  useEffect(() => {
    load()
  }, [])

  async function add() {
    if (title.trim() === '') return
    await fetch(`${API_BASE}/api/v1/ip`, {
      method: 'POST',
      headers: jsonAuthHeaders(),
      body: JSON.stringify({ title, description: desc }),
    })
    setTitle('')
    setDesc('')
    load()
  }

  async function del(id: number) {
    await fetch(`${API_BASE}/api/v1/ip/${id}`, { method: 'DELETE', headers: authHeaders() })
    load()
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#9D8CFF]/70">NEW MODULE</p>
          <h2 className="nx-gradient-text font-display mt-1 text-3xl font-black">IP REGISTRY</h2>
          <p className="mt-1 text-sm text-white/60">Register your projects, achievements, and skills with dates.</p>
        </div>
        <button onClick={onBack} className="nx-btn">← BACK TO HOME</button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">ADD ENTRY</h3>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (e.g. NEXUS ONE project)"
          className="nx-input mb-3"
        />
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Description (what you built / achieved)"
          rows={3}
          className="nx-input mb-3"
        />
        <button onClick={add} className="nx-btn-solid">Add entry</button>

        <ul className="relative mt-4 space-y-2">
          {entries.map((e) => (
            <li key={e.id} className="flex items-start justify-between border border-white/10 bg-white/[0.03] p-3">
              <div>
                <p className="text-sm font-semibold text-white">{e.title}</p>
                <p className="text-xs text-white/60">{e.description}</p>
                <p className="mt-1 text-[10px] text-[#9D8CFF]/60">{e.date}</p>
              </div>
              <button onClick={() => del(e.id)} className="text-xs text-rose-300/70 hover:text-rose-300">Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default IpRegistryPage