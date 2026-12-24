import SecurityCard from './SecurityCard'

type SecurityPageProps = {
  onBack: () => void
}

function SecurityPage({ onBack }: SecurityPageProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#00f5d4]/70">
            SYSTEM // AUDIT
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            SECURITY
          </h2>
          <p className="mt-1 text-sm text-teal-200/70">
            Live security checks and system posture.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← BACK TO HOME
        </button>
      </div>

      <SecurityCard />
    </section>
  )
}

export default SecurityPage