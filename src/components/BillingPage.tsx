export default function BillingPage({ onBack }: { onBack: () => void }) {
  return (
    <section className="space-y-4">
      <button onClick={onBack} className="nx-btn">Back</button>
      <div className="nx-panel">
        <h2 className="text-2xl font-bold text-white">Nexus One is free</h2>
        <p className="mt-2 text-sm text-white/70">All modules are free for everyone.</p>
      </div>
    </section>
  )
}
