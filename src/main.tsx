import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Intro from './components/Intro'
import './index.css'

const INTRO_KEY = 'nexus-one-intro-seen'

function hasSeenIntro(): boolean {
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1'
  } catch {
    return false
  }
}

function Root() {
  const [showIntro, setShowIntro] = useState(!hasSeenIntro())

  return (
    <>
      {showIntro && <Intro onDone={() => setShowIntro(false)} />}
      <App />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>
)