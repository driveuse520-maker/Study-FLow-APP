import { motion, AnimatePresence } from 'framer-motion'
import { LayoutGrid, Timer, CalendarClock, TimerReset, NotebookPen, LogOut, X, Flame } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import '../styles/sidebar.css'

const ICONS = {
  dashboard: LayoutGrid,
  stopwatch: Timer,
  events: CalendarClock,
  pomodoro: TimerReset,
  notes: NotebookPen,
}

function NavList({ sections, active, onSelect }) {
  return (
    <nav className="sidebar-nav">
      {Object.entries(sections).map(([key, { label }]) => {
        const Icon = ICONS[key]
        const isActive = key === active
        return (
          <button
            key={key}
            className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
            onClick={() => onSelect(key)}
          >
            {isActive && (
              <motion.span
                layoutId="nav-active-pill"
                className="nav-active-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <Icon size={18} strokeWidth={2} className="nav-icon" />
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export default function Sidebar({ active, onSelect, sections, mobileOpen, onCloseMobile, guest }) {
  const { user, logout } = useAuth()
  const name = user?.displayName || user?.email?.split('@')[0] || (guest ? 'Guest' : 'Student')
  const initial = name.charAt(0).toUpperCase()

  return (
    <>
      <aside className="sidebar sidebar-desktop">
        <div className="sidebar-brand">
          <div className="brand-mark"><Flame size={16} /></div>
          <div>
            <div className="brand-name">StudyFlow</div>
            <div className="brand-tag">focus, tracked</div>
          </div>
        </div>

        <NavList sections={sections} active={active} onSelect={onSelect} />

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{initial}</div>
            <div className="user-meta">
              <div className="user-name">{name}</div>
              <div className="user-sub">{guest ? 'Local mode' : user?.email}</div>
            </div>
          </div>
          {!guest && (
            <button className="btn btn-icon" onClick={logout} aria-label="Sign out">
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            className="sidebar sidebar-mobile"
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <div className="sidebar-mobile-head">
              <div className="sidebar-brand">
                <div className="brand-mark"><Flame size={16} /></div>
                <div>
                  <div className="brand-name">StudyFlow</div>
                  <div className="brand-tag">focus, tracked</div>
                </div>
              </div>
              <button className="btn btn-icon" onClick={onCloseMobile} aria-label="Close menu">
                <X size={16} />
              </button>
            </div>

            <NavList sections={sections} active={active} onSelect={onSelect} />

            <div className="sidebar-footer">
              <div className="user-chip">
                <div className="user-avatar">{initial}</div>
                <div className="user-meta">
                  <div className="user-name">{name}</div>
                  <div className="user-sub">{guest ? 'Local mode' : user?.email}</div>
                </div>
              </div>
              {!guest && (
                <button className="btn btn-icon" onClick={logout} aria-label="Sign out">
                  <LogOut size={16} />
                </button>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
