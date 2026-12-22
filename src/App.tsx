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
import ChatPanel from './components/ChatPanel'
import AuthScreen from './components/AuthScreen'
import type { User } from './components/AuthScreen'

const TOKEN_KEY = 'nexus-one-token'
const ME_URL = 'http://127.0.0.1:8000/api/v1/auth/me'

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
    // storage unavailable: you will need to sign in again after a refresh
  }
}

function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // nothing to clear
  }
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(readToken() !== null)
  const [active, setActive] = useState('Home')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const token = readToken()
    if (token === null) return

    fetch(ME_URL, { headers: { Authorization: 'Bearer ' + token } })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => setUser(data))
      .catch(() => clearToken())
      .finally(() => setChecking(false))
  }, [])

  function handleSignedIn(signedInUser: User, token: string) {
    saveToken(token)
    setUser(signedInUser)
  }

  function handleSignOut() {
    clearToken()
    setUser(null)
    setActive('Home')
    setSearch('')
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070312] text-purple-200">
        Checking your sign-in...
      </div>
    )
  }

  if (user === null) {
    return <AuthScreen onSignedIn={handleSignedIn} />
  }

  return (
    <div className="flex h-screen bg-[#070312] text-white">
      <Sidebar active={active} onSelect={setActive} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          search={search}
          onSearch={setSearch}
          userName={user.name}
          userEmail={user.email}
          onSignOut={handleSignOut}
        />

        <main className="flex-1 space-y-6 overflow-y-auto p-8">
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
          ) : (
            <ModulePage label={active} onBack={() => setActive('Home')} />
          )}
        </main>
      </div>

      <ChatPanel />
    </div>
  )
}

export default App