import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import WelcomeBanner from './components/WelcomeBanner'
import StatsCard from './components/StatsCard'
import ModuleCards from './components/ModuleCards'
import TasksCard from './components/TasksCard'
import ExamCard from './components/ExamCard'
import NotesCard from './components/NotesCard'
import StudyPlanCard from './components/StudyPlanCard'
import QuizCard from './components/QuizCard'
import SecurityCard from './components/SecurityCard'
import DataCard from './components/DataCard'
import ModulePage from './components/ModulePage'
import NexusPage from './components/NexusPage'
import LifeOsPage from './components/LifeOsPage'
import WorldBrainPage from './components/WorldBrainPage'
import SeeAiPage from './components/SeeAiPage'
import SkillversePage from './components/SkillversePage'
import ZeroAppPage from './components/ZeroAppPage'
import HumanConnectPage from './components/HumanConnectPage'
import DnaEnginePage from './components/DnaEnginePage'
import IpRegistryPage from './components/IpRegistryPage'
import SecurityPage from './components/SecurityPage'
import SettingsPage from './components/SettingsPage'
import ChatPanel from './components/ChatPanel'
import AuthScreen from './components/AuthScreen'
import LandingPage from './components/LandingPage'
import LiveBackground from './components/LiveBackground'
import type { User } from './components/AuthScreen'

const TOKEN_KEY = 'nexus-one-token'
const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const ME_URL = `${API_BASE}/api/v1/auth/me`

function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function saveToken(token: string) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token)
  } catch {
    // ignore
  }
}

function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore
  }
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(readToken() !== null)
  const [active, setActive] = useState('Home')
  const [search, setSearch] = useState('')
  const [showLanding, setShowLanding] = useState(true)

  useEffect(() => {
    const token = readToken()
    if (token === null) return

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)

    fetch(ME_URL, {
      headers: { Authorization: 'Bearer ' + token },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => setUser(data))
      .catch(() => clearToken())
      .finally(() => {
        clearTimeout(timer)
        setChecking(false)
      })
  }, [])

  function handleSignedIn(signedInUser: User, token: string) {
    saveToken(token)
    setUser(signedInUser)
    setShowLanding(false)
  }

  function handleSignOut() {
    clearToken()
    setUser(null)
    setActive('Home')
    setSearch('')
    setShowLanding(true)
  }

  if (checking) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-transparent text-[#B18CFF]">
        <LiveBackground />
        <span className="relative z-10">Checking your sign-in...</span>
      </div>
    )
  }

  if (user === null) {
    return (
      <div className="relative h-screen overflow-hidden bg-transparent">
        <LiveBackground />
        <div className="relative z-10 h-full">
          {showLanding ? (
            <LandingPage onStart={() => setShowLanding(false)} />
          ) : (
            <AuthScreen onSignedIn={handleSignedIn} />
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-screen overflow-hidden bg-transparent text-[#EAF0FF]">
      <LiveBackground />
      <Sidebar active={active} onSelect={setActive} />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          search={search}
          onSearch={setSearch}
          userName={user.name}
          userEmail={user.email || ''}
          onSignOut={handleSignOut}
        />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <main className="min-w-0 flex-1 space-y-6 overflow-y-auto p-6 lg:p-8">
            {active === 'Home' ? (
              <>
                <WelcomeBanner />
                <StatsCard />
                <ModuleCards search={search} onOpen={setActive} />

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                  <TasksCard />
                  <ExamCard />
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                  <NotesCard />
                  <StudyPlanCard />
                </div>

                <QuizCard />

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                  <SecurityCard />
                  <DataCard />
                </div>
              </>
            ) : active === 'NEXUS' ? (
              <NexusPage onBack={() => setActive('Home')} onNavigate={setActive} />
            ) : active === 'LIFE OS' ? (
              <LifeOsPage onBack={() => setActive('Home')} />
            ) : active === 'WORLD BRAIN' ? (
              <WorldBrainPage onBack={() => setActive('Home')} />
            ) : active === 'SEE AI' ? (
              <SeeAiPage onBack={() => setActive('Home')} />
            ) : active === 'SKILLVERSE' ? (
              <SkillversePage onBack={() => setActive('Home')} />
            ) : active === 'ZERO APP' ? (
              <ZeroAppPage onBack={() => setActive('Home')} />
            ) : active === 'HUMAN CONNECT' ? (
              <HumanConnectPage onBack={() => setActive('Home')} />
            ) : active === 'DNA ENGINE' ? (
              <DnaEnginePage onBack={() => setActive('Home')} />
            ) : active === 'IP REGISTRY' ? (
              <IpRegistryPage onBack={() => setActive('Home')} />
            ) : active === 'Security' ? (
              <SecurityPage onBack={() => setActive('Home')} />
            ) : active === 'Settings' ? (
              <SettingsPage onBack={() => setActive('Home')} />
            ) : (
              <ModulePage label={active} onBack={() => setActive('Home')} />
            )}
          </main>

          <ChatPanel />
        </div>
      </div>
    </div>
  )
}

export default App