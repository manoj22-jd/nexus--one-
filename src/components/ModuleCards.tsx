const modules = [
  { num: 1, icon: '🧠', name: 'NEXUS', label: 'NEXUS', text: 'Universal problem solver. Ask, plan and solve.' },
  { num: 2, icon: '🗂️', name: 'LIFE OS', label: 'LIFE OS', text: 'Tasks, reminders, notes and goals in one place.' },
  { num: 3, icon: '🌍', name: 'WORLD BRAIN', label: 'WORLD BRAIN', text: 'Research with sources and citations.' },
  { num: 4, icon: '👁️', name: 'SEE AI', label: 'SEE AI', text: 'Understand images, documents and charts.' },
  { num: 5, icon: '🎓', name: 'SKILLVERSE', label: 'SKILLVERSE', text: 'Study plans, quizzes and progress tracking.' },
  { num: 6, icon: '🎙️', name: 'ZERO APP', label: 'ZERO APP', text: 'Voice commands and safe automation.' },
  { num: 7, icon: '🤝', name: 'HUMAN CONNECT', label: 'HUMAN CONNECT', text: 'Find mentors, experts and teammates.' },
]

type ModuleCardsProps = {
  search: string
  onOpen: (label: string) => void
}

function ModuleCards({ search, onOpen }: ModuleCardsProps) {
  const text = search.trim().toLowerCase()
  const shown = modules.filter(
    (m) =>
      m.name.toLowerCase().includes(text) ||
      m.text.toLowerCase().includes(text)
  )

  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold text-purple-100">
        Your 7 Modules
      </h3>

      {shown.length === 0 && (
        <p className="text-sm text-purple-200/60">
          No module matches "{search}".
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {shown.map((m) => (
          <div
            key={m.name}
            className="flex flex-col rounded-2xl border border-purple-400/20 bg-white/5 p-4 backdrop-blur-xl transition hover:border-purple-400/60 hover:bg-white/10"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 text-xs font-bold">
                {m.num}
              </span>
              <span className="font-semibold">
                {m.icon} {m.name}
              </span>
            </div>

            <p className="mt-3 flex-1 text-sm text-purple-100/70">{m.text}</p>

            <button
              onClick={() => onOpen(m.label)}
              className="mt-4 rounded-xl border border-purple-400/40 bg-purple-600/30 px-3 py-2 text-sm font-medium transition hover:bg-purple-600/60"
            >
              Open →
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}

export default ModuleCards