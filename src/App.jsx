import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useAuth } from './context/AuthContext'
import Sidebar from './components/Sidebar'
import Login from './components/Login'
import Stopwatch from './pages/Stopwatch'
import Events from './pages/Events'
import Pomodoro from './pages/Pomodoro'
import Notes from './pages/Notes'
import Dashboard from './pages/Dashboard'
import './styles/app.css'

const SECTIONS = {
  dashboard: { label: 'Overview', Component: Dashboard },
  stopwatch: { label: 'Stopwatch', Component: Stopwatch },
  events: { label: 'Events', Component: Events },
  pomodoro: { label: 'Focus Timer', Component: Pomodoro },
  notes: { label: 'Notes & Flashcards', Component: Notes },
}

export default function App() {
  const { user, loading } = useAuth()
  const [section, setSection] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [guest, setGuest] = useState(false)

  if (loading) {
    return (
      <div className="boot-screen">
        <div className="boot-ring" />
      </div>
    )
  }

  if (!user && !guest) {
    return <Login onGuest={() => setGuest(true)} />
  }

  const ActiveComponent = SECTIONS[section].Component

  return (
    <div className="app-shell">
      <Sidebar
        active={section}
        onSelect={(key) => {
          setSection(key)
          setMobileOpen(false)
        }}
        sections={SECTIONS}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        guest={guest}
      />

      <div className="app-main">
        <header className="app-topbar">
          <button className="btn btn-icon topbar-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={18} />
          </button>
          <h1 className="topbar-title">{SECTIONS[section].label}</h1>
        </header>

        <main className="app-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <ActiveComponent goTo={setSection} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          >
            <button className="btn btn-icon mobile-close" aria-label="Close menu">
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
