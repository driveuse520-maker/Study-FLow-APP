import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, RotateCcw, Settings2, Coffee, Brain } from 'lucide-react'
import { useCollection } from '../hooks/useCollection'
import '../styles/pomodoro.css'

const DEFAULTS = { focus: 25, short: 5, long: 15, cyclesBeforeLong: 4 }

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.connect(g)
    g.connect(ctx.destination)
    o.frequency.value = 660
    g.gain.setValueAtTime(0.0001, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6)
    o.start()
    o.stop(ctx.currentTime + 0.6)
  } catch {}
}

export default function Pomodoro() {
  const { add } = useCollection('pomodoroSessions')
  const [settings, setSettings] = useState(DEFAULTS)
  const [showSettings, setShowSettings] = useState(false)
  const [mode, setMode] = useState('focus') // focus | short | long
  const [secondsLeft, setSecondsLeft] = useState(DEFAULTS.focus * 60)
  const [running, setRunning] = useState(false)
  const [cycle, setCycle] = useState(1)
  const [completedFocusSessions, setCompletedFocusSessions] = useState(0)
  const intervalRef = useRef(null)

  const totalForMode = { focus: settings.focus, short: settings.short, long: settings.long }[mode] * 60

  useEffect(() => {
    if (!running) return
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          handleComplete()
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode])

  const handleComplete = () => {
    playChime()
    if (mode === 'focus') {
      add({ minutes: settings.focus, completedAt: new Date().toISOString() })
      setCompletedFocusSessions((c) => c + 1)
      const next = cycle >= settings.cyclesBeforeLong ? 'long' : 'short'
      setMode(next)
      setCycle(next === 'long' ? 1 : cycle + 1)
      setSecondsLeft((next === 'long' ? settings.long : settings.short) * 60)
    } else {
      setMode('focus')
      setSecondsLeft(settings.focus * 60)
    }
    setRunning(false)
  }

  const toggle = () => setRunning((r) => !r)
  const reset = () => {
    setRunning(false)
    setSecondsLeft(totalForMode)
  }

  const switchMode = (m) => {
    setRunning(false)
    setMode(m)
    setSecondsLeft({ focus: settings.focus, short: settings.short, long: settings.long }[m] * 60)
  }

  const applySettings = (next) => {
    setSettings(next)
    setShowSettings(false)
    setRunning(false)
    setSecondsLeft({ focus: next.focus, short: next.short, long: next.long }[mode] * 60)
  }

  const progress = 1 - secondsLeft / totalForMode
  const circumference = 2 * Math.PI * 108
  const offset = circumference * (1 - progress)
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="pomo-page">
      <div className="pomo-stage glass-card">
        <div className="pomo-modes">
          {[
            { key: 'focus', label: 'Focus', Icon: Brain },
            { key: 'short', label: 'Short break', Icon: Coffee },
            { key: 'long', label: 'Long break', Icon: Coffee },
          ].map(({ key, label, Icon }) => (
            <button key={key} className={`pomo-mode-btn ${mode === key ? 'pomo-mode-active' : ''}`} onClick={() => switchMode(key)}>
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>

        <div className="pomo-ring-wrap">
          <svg viewBox="0 0 240 240" className="pomo-ring">
            <circle cx="120" cy="120" r="108" className="pomo-track" />
            <motion.circle
              cx="120" cy="120" r="108"
              className={`pomo-progress pomo-progress-${mode}`}
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </svg>
          <div className="pomo-display mono">
            <span className="pomo-time">{mm}:{ss}</span>
            <span className="pomo-cycle">Session {completedFocusSessions + 1} · Round {cycle}/{settings.cyclesBeforeLong}</span>
          </div>
        </div>

        <div className="pomo-controls">
          <button className="btn btn-icon" onClick={reset} aria-label="Reset"><RotateCcw size={17} /></button>
          <button className={`pomo-main-btn pomo-main-${mode}`} onClick={toggle} aria-label={running ? 'Pause' : 'Start'}>
            {running ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" style={{ marginLeft: 3 }} />}
          </button>
          <button className="btn btn-icon" onClick={() => setShowSettings((s) => !s)} aria-label="Settings"><Settings2 size={17} /></button>
        </div>

        {showSettings && (
          <motion.div className="pomo-settings" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <SettingsForm settings={settings} onApply={applySettings} />
          </motion.div>
        )}
      </div>

      <div className="pomo-summary glass-card">
        <h3>Today's rhythm</h3>
        <div className="pomo-stat-grid">
          <div className="pomo-stat">
            <span className="pomo-stat-num">{completedFocusSessions}</span>
            <span className="pomo-stat-label">Sessions completed</span>
          </div>
          <div className="pomo-stat">
            <span className="pomo-stat-num">{completedFocusSessions * settings.focus}</span>
            <span className="pomo-stat-label">Minutes focused</span>
          </div>
        </div>
        <p className="pomo-hint">Each focus block is logged automatically — check the Overview tab for your full trend.</p>
      </div>
    </div>
  )
}

function SettingsForm({ settings, onApply }) {
  const [local, setLocal] = useState(settings)
  return (
    <form
      className="pomo-settings-form"
      onSubmit={(e) => {
        e.preventDefault()
        onApply(local)
      }}
    >
      <label>Focus (min)<input type="number" min="1" max="120" value={local.focus} onChange={(e) => setLocal({ ...local, focus: +e.target.value })} /></label>
      <label>Short break<input type="number" min="1" max="60" value={local.short} onChange={(e) => setLocal({ ...local, short: +e.target.value })} /></label>
      <label>Long break<input type="number" min="1" max="60" value={local.long} onChange={(e) => setLocal({ ...local, long: +e.target.value })} /></label>
      <label>Rounds<input type="number" min="1" max="12" value={local.cyclesBeforeLong} onChange={(e) => setLocal({ ...local, cyclesBeforeLong: +e.target.value })} /></label>
      <button type="submit" className="btn btn-primary">Apply</button>
    </form>
  )
}
