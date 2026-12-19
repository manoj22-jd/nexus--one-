import { useState } from 'react'

const KEYS = ['nexus-one-tasks', 'nexus-one-exams', 'nexus-one-notes']

function readAll() {
  const data: Record<string, unknown> = {}
  for (const key of KEYS) {
    try {
      const saved = localStorage.getItem(key)
      data[key] = saved === null ? [] : JSON.parse(saved)
    } catch {
      data[key] = []
    }
  }
  return data
}

function DataCard() {
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState('')

  function exportData() {
    const text = JSON.stringify(readAll(), null, 2)
    const blob = new Blob([text], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'nexus-one-my-data.json'
    link.click()
    URL.revokeObjectURL(url)
    setMessage('Your data was downloaded as nexus-one-my-data.json')
  }

  function deleteData() {
    try {
      for (const key of KEYS) localStorage.removeItem(key)
    } catch {
      // nothing to delete if storage is unavailable
    }
    window.location.reload()
  }

  return (
    <section className="rounded-2xl border border-purple-400/20 bg-white/5 p-5 backdrop-blur-xl">
      <h3 className="mb-2 text-lg font-semibold text-purple-100">
        🔒 Your Data
      </h3>
      <p className="mb-4 text-sm text-purple-100/70">
        Your tasks, exams and notes are stored only in this browser, on this
        computer. Nothing is sent to any server.
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={exportData}
          className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium transition hover:bg-purple-500"
        >
          Download my data
        </button>

        {!confirming && (
          <button
            onClick={() => setConfirming(true)}
            className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-2 text-sm text-red-200 transition hover:bg-red-500/20"
          >
            Delete all my data
          </button>
        )}
      </div>

      {confirming && (
        <div className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 p-3">
          <p className="text-sm text-red-100">
            This permanently deletes all your tasks, exams and notes. It cannot
            be undone. Are you sure?
          </p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={deleteData}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium transition hover:bg-red-500"
            >
              Yes, delete everything
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm transition hover:bg-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {message !== '' && (
        <p className="mt-3 text-sm text-green-300">{message}</p>
      )}
    </section>
  )
}

export default DataCard