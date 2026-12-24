import { Component, StrictMode } from 'react'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

type BoundaryState = { error: string | null }

class ErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null }

  static getDerivedStateFromError(error: unknown): BoundaryState {
    return { error: error instanceof Error ? error.message : String(error) }
  }

  render() {
    if (this.state.error !== null) {
      return (
        <div className="min-h-screen bg-[#070312] p-8 text-white">
          <h1 className="text-xl font-bold text-red-300">
            Something crashed while drawing the page
          </h1>
          <p className="mt-3 text-sm text-purple-200/70">
            Please send me the red text below:
          </p>
          <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-white/5 p-4 text-sm text-red-300">
            {this.state.error}
          </pre>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)