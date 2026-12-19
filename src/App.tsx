import { useState } from 'react'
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

function App() {
  const [active, setActive] = useState('Home')
  const [search, setSearch] = useState('')

  return (
    <div className="flex h-screen bg-[#070312] text-white">
      <Sidebar active={active} onSelect={setActive} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar search={search} onSearch={setSearch} />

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