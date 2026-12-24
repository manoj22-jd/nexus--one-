import { useEffect, useState } from 'react'

const THEME_KEY = 'nexus-one-theme'
const LANG_KEY = 'nexus-one-lang'

type SettingsPageProps = {
  onBack: () => void
}

function SettingsPage({ onBack }: SettingsPageProps) {
  const [theme, setTheme] = useState('observatory')
  const [lang, setLang] = useState('en-IN')
  const [saved, setSaved] = useState('')

  useEffect(() => {
    try {
      const t = localStorage.getItem(THEME_KEY)
      const l = localStorage.getItem(LANG_KEY)
      if (t) setTheme(t)
      if (l) setLang(l)
    } catch {
      // ignore
    }
  }, [])

  function save() {
    try {
      localStorage.setItem(THEME_KEY, theme)
      localStorage.setItem(LANG_KEY, lang)
      setSaved('Settings saved.')
      setTimeout(() => setSaved(''), 2000)
    } catch {
      setSaved('Could not save settings in this browser.')
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#00f5d4]/70">
            SYSTEM // CONFIG
          </p>
          <h2 className="nx-gradient-text mt-1 text-3xl font-black">
            SETTINGS
          </h2>
          <p className="mt-1 text-sm text-teal-200/70">
            Preferences and account controls.
          </p>
        </div>

        <button onClick={onBack} className="nx-btn">
          ← BACK TO HOME
        </button>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">APPEARANCE</h3>

        <div className="relative space-y-5">
          <div>
            <p className="mb-2 text-[10px] tracking-widest text-[#00f5d4]/70">
              THEME
            </p>
            <div className="flex gap-2">
              {[
                { value: 'observatory', label: '◈ Observatory' },
                { value: 'midnight', label: '◆ Midnight' },
              ].map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTheme(t.value)}
                  className={
                    'border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ' +
                    (theme === t.value
                      ? 'border-[#00f5d4] bg-[#00f5d4]/15 text-[#00f5d4]'
                      : 'border-white/10 bg-white/[0.03] text-teal-100/70 hover:border-[#00f5d4]/40 hover:bg-white/10')
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-teal-200/50">
              Theme preference is saved and will be applied in a future update.
            </p>
          </div>

          <div>
            <p className="mb-2 text-[10px] tracking-widest text-[#00f5d4]/70">
              LANGUAGE
            </p>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="nx-input w-auto [color-scheme:dark]"
            >
              <option value="en-IN">English (India)</option>
              <option value="en-US">English (US)</option>
              <option value="hi-IN">हिन्दी (Hindi)</option>
            </select>
          </div>

          <button onClick={save} className="nx-btn">
            SAVE PREFERENCES
          </button>

          {saved !== '' && (
            <p className="border border-[#00f5d4]/40 bg-[#00f5d4]/10 px-3 py-2 text-sm text-[#00f5d4]">
              {saved}
            </p>
          )}
        </div>
      </div>

      <div className="nx-panel">
        <div className="nx-panel-glow" />
        <h3 className="nx-label relative mb-4">ACCOUNT</h3>
        <ul className="relative space-y-2 text-sm text-teal-100/80">
          <li className="flex items-center justify-between border border-white/5 bg-white/[0.02] px-3 py-2">
            <span>Signed in</span>
            <span className="text-[#00f5d4]">Yes</span>
          </li>
          <li className="flex items-center justify-between border border-white/5 bg-white/[0.02] px-3 py-2">
            <span>Password security</span>
            <span className="text-[#00f5d4]">Argon2 hash</span>
          </li>
          <li className="flex items-center justify-between border border-white/5 bg-white/[0.02] px-3 py-2">
            <span>Session storage</span>
            <span className="text-[#00f5d4]">JWT in sessionStorage</span>
          </li>
          <li className="flex items-center justify-between border border-white/5 bg-white/[0.02] px-3 py-2">
            <span>Delete account</span>
            <span className="text-[#ffb703]">Not built yet</span>
          </li>
        </ul>
      </div>
    </section>
  )
}

export default SettingsPage