type Props = { search: string; onOpen: (label: string) => void }

const modules = [
  ['✦', 'NEXUS', 'Ask questions and solve problems with AI'],
  ['🗂️', 'LIFE OS', 'Plan your tasks, notes and exams'],
  ['🌍', 'WORLD BRAIN', 'Research any topic'],
  ['👁️', 'SEE AI', 'Understand images and documents'],
  ['🎓', 'SKILLVERSE', 'Study plans and quizzes'],
  ['🎙️', 'ZERO APP', 'Control the app by voice'],
  ['🤝', 'HUMAN CONNECT', 'Find mentors and teammates'],
  ['🧬', 'DNA ENGINE', 'Your learning profile'],
  ['📜', 'IP REGISTRY', 'Record projects and achievements'],
]

export default function ModuleCards({ search, onOpen }: Props) {
  const q = search.trim().toLowerCase()
  const list = modules.filter(([, name, text]) => `${name} ${text}`.toLowerCase().includes(q))

  return (
    <section>
      <h3 className="mb-4 text-lg font-bold tracking-tight text-white">Your workspace</h3>
      {list.length === 0 && <p className="text-sm text-white/50">No module matches your search.</p>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {list.map(([icon, name, text]) => (
          <button
            key={name}
            onClick={() => onOpen(name)}
            className="group rounded-2xl border bg-white/[0.04] p-5 text-left backdrop-blur-xl"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#d4af37]/30 to-[#8055FF]/30 text-xl">
              {icon}
            </span>
            <span className="mt-4 block text-sm font-bold tracking-wide text-white">{name}</span>
            <span className="mt-1 block text-xs text-white/60">{text}</span>
            <span className="mt-4 block text-xs font-semibold text-[#e8cd7a]">Open →</span>
          </button>
        ))}
      </div>
    </section>
  )
}
