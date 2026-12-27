type LegalProps = { onBack: () => void }

export function PrivacyPage({ onBack }: LegalProps) {
  return (
    <div className="min-h-screen bg-[#080B18] p-8 text-white/80">
      <div className="mx-auto max-w-3xl">
        <button onClick={onBack} className="nx-btn mb-6">← Back</button>
        <h1 className="nx-gradient-text font-display text-3xl font-black">Privacy Policy</h1>
        <p className="mt-2 text-xs text-white/40">Last updated: December 2026</p>
        <div className="mt-6 space-y-4 text-sm leading-relaxed">
          <p>Nexus One stores your tasks, notes, exams, and documents in a Postgres database. Your data is isolated per account and never shared with other users.</p>
          <p>Passwords are hashed with Argon2. Email addresses are used only to send verification codes for sign-up and password reset.</p>
          <p>AI features send your prompts to Google Gemini. Do not enter sensitive personal data in AI chats.</p>
          <p>We do not sell your data. You can delete your account data from the Settings page.</p>
          <p>Contact: manojdurgale2005@gmail.com</p>
        </div>
      </div>
    </div>
  )
}

export function TermsPage({ onBack }: LegalProps) {
  return (
    <div className="min-h-screen bg-[#080B18] p-8 text-white/80">
      <div className="mx-auto max-w-3xl">
        <button onClick={onBack} className="nx-btn mb-6">← Back</button>
        <h1 className="nx-gradient-text font-display text-3xl font-black">Terms of Service</h1>
        <p className="mt-2 text-xs text-white/40">Last updated: December 2026</p>
        <div className="mt-6 space-y-4 text-sm leading-relaxed">
          <p>Nexus One is provided as-is for educational and personal use. We do not guarantee uptime, data retention, or AI accuracy.</p>
          <p>You are responsible for keeping your password secure. Do not share your account.</p>
          <p>AI-generated content may be incorrect. Always verify important information.</p>
          <p>We may update these terms. Continued use means you accept the current version.</p>
          <p>Contact: manojdurgale2005@gmail.com</p>
        </div>
      </div>
    </div>
  )
}