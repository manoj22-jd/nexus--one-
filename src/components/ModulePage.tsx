type ModuleInfo = {
  icon: string
  summary: string
  features: string[]
}

const info: Record<string, ModuleInfo> = {
  NEXUS: {
    icon: '🧠',
    summary: 'Universal problem solver that understands, plans and helps solve tasks.',
    features: ['Ask questions in plain language', 'Break big problems into steps', 'Ask your approval before any action'],
  },
  'LIFE OS': {
    icon: '🗂️',
    summary: 'Your personal workspace for tasks, notes, goals and reminders.',
    features: ['Tasks and reminders', 'Notes and documents', 'Goal tracking'],
  },
  'WORLD BRAIN': {
    icon: '🌍',
    summary: 'Research assistant that shows its sources.',
    features: ['Research summaries with sources', 'Compare facts and spot conflicts', 'Export research reports'],
  },
  'SEE AI': {
    icon: '👁️',
    summary: 'Understands images, documents and charts.',
    features: ['Upload and analyse images', 'Read text from images (OCR)', 'Explain charts and diagrams'],
  },
  SKILLVERSE: {
    icon: '🎓',
    summary: 'Personalised learning with study plans, quizzes and progress tracking.',
    features: ['Study plan from your exam date', 'Practice questions and quizzes', 'Find your weak topics'],
  },
  'ZERO APP': {
    icon: '🎙️',
    summary: 'Voice commands and safe, permission-based automation.',
    features: ['Speak to create tasks', 'Confirm before important actions', 'History of every action'],
  },
  'HUMAN CONNECT': {
    icon: '🤝',
    summary: 'Find mentors, experts and project teammates.',
    features: ['Skill profiles', 'Find mentors and teammates', 'Report and block controls'],
  },
  Security: {
    icon: '🛡️',
    summary: 'Account security and activity records.',
    features: ['Sign-in sessions', 'Security event history', 'Two-step verification'],
  },
  Settings: {
    icon: '⚙️',
    summary: 'Your preferences and privacy controls.',
    features: ['Theme and language', 'Export your data', 'Delete your data'],
  },
}

type ModulePageProps = {
  label: string
  onBack: () => void
}

function ModulePage({ label, onBack }: ModulePageProps) {
  const item = info[label]

  return (
    <section className="rounded-3xl border border-purple-400/20 bg-white/5 p-8 backdrop-blur-xl">
      <button
        onClick={onBack}
        className="mb-6 rounded-xl border border-white/10 px-3 py-1.5 text-sm text-purple-100 transition hover:bg-white/10"
      >
        ← Back to Home
      </button>

      <h2 className="text-3xl font-bold">
        {item ? item.icon : ''} {label}
      </h2>

      <span className="mt-3 inline-block rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1 text-xs text-yellow-200">
        Not built yet
      </span>

      {item && (
        <>
          <p className="mt-4 text-purple-100/80">{item.summary}</p>

          <h3 className="mt-6 mb-2 text-sm font-semibold text-purple-200">
            Planned features
          </h3>
          <ul className="space-y-2">
            {item.features.map((f) => (
              <li
                key={f}
                className="rounded-xl bg-white/5 px-3 py-2 text-sm text-purple-50"
              >
                {f}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

export default ModulePage