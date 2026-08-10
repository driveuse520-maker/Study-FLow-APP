import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, RotateCcw, Flag, Trash2 } from 'lucide-react'
import '../styles/stopwatch.css'

function formatTime(ms) {
  const totalMs = Math.max(0, ms)
  const h = Math.floor(totalMs / 3600000)
  const m = Math.floor((totalMs % 3600000) / 60000)
  const s = Math.floor((totalMs % 60000) / 1000)
  const cs = Math.floor((totalMs % 1000) / 10)
  const pad = (n, l = 2) => String(n).padStart(l, '0')
  return { h: pad(h), m: pad(m), s: pad(s), cs: pad(cs) }
}

export default function Stopwatch() {
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [laps, setLaps] = useState([])
  const startRef = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    if (!running) return
    const tick = () => {
      setElapsed(Date.now() - startRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [running])

  const toggle = () => {
    if (running) {
      setRunning(false)
    } else {
      startRef.current = Date.now() - elapsed
      setRunning(true)
    }
  }

  const reset = () => {
    setRunning(false)
    setElapsed(0)
    setLaps([])
  }

  const addLap = () => {
    if (!running) return
    setLaps((prev) => {
      const lastTotal = prev[0]?.total ?? 0
      return [{ id: crypto.randomUUID(), index: prev.length + 1, total: elapsed, split: elapsed - lastTotal }, ...prev]
    })
  }

  const t = formatTime(elapsed)
  const fastest = laps.length > 1 ? Math.min(...laps.map((l) => l.split)) : null
  const slowest = laps.length > 1 ? Math.max(...laps.map((l) => l.split)) : null

  return (
    <div className="stopwatch-page">
      <div className="stopwatch-stage glass-card">
        <div className={`sw-ring-wrap ${running ? 'sw-running' : ''}`}>
          <svg viewBox="0 0 240 240" className="sw-ring">
            <circle cx="120" cy="120" r="108" className="sw-ring-track" />
            <circle cx="120" cy="120" r="108" className="sw-ring-active" />
          </svg>
          <div className="sw-display mono">
            <span className="sw-hm">{t.h}:{t.m}:{t.s}</span>
            <span className="sw-cs">.{t.cs}</span>
          </div>
          <div className={`sw-status pill ${running ? 'pill-amber' : ''}`}>{running ? 'Running' : elapsed > 0 ? 'Paused' : 'Ready'}</div>
        </div>

        <div className="sw-controls">
          <button className="btn btn-icon sw-reset" onClick={reset} aria-label="Reset" disabled={elapsed === 0 && !running}>
            <RotateCcw size={17} />
          </button>

          <button className={`sw-main-btn ${running ? 'sw-main-pause' : 'sw-main-play'}`} onClick={toggle} aria-label={running ? 'Pause' : 'Start'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={running ? 'pause' : 'play'}
                initial={{ scale: 0.6, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.6, opacity: 0, rotate: 20 }}
                transition={{ duration: 0.18 }}
              >
                {running ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" style={{ marginLeft: 3 }} />}
              </motion.span>
            </AnimatePresence>
          </button>

          <button className="btn btn-icon sw-flag" onClick={addLap} disabled={!running} aria-label="Add flag">
            <Flag size={17} />
          </button>
        </div>
      </div>

      <div className="stopwatch-laps glass-card">
        <div className="laps-head">
          <h3>Flags</h3>
          {laps.length > 0 && (
            <button className="btn btn-icon" onClick={() => setLaps([])} aria-label="Clear flags">
              <Trash2 size={15} />
            </button>
          )}
        </div>

        {laps.length === 0 ? (
          <div className="laps-empty">
            <Flag size={22} />
            <p>Tap the flag while running to stamp a split — just like on your phone.</p>
          </div>
        ) : (
          <ul className="laps-list mono">
            <AnimatePresence initial={false}>
              {laps.map((lap) => {
                const ft = formatTime(lap.total)
                const st = formatTime(lap.split)
                const tag = lap.split === fastest ? 'fastest' : lap.split === slowest ? 'slowest' : null
                return (
                  <motion.li
                    key={lap.id}
                    layout
                    initial={{ opacity: 0, x: -24, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    exit={{ opacity: 0, x: 24, height: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className={`lap-row ${tag ? `lap-${tag}` : ''}`}
                  >
                    <span className="lap-index">#{String(lap.index).padStart(2, '0')}</span>
                    <span className="lap-split">{st.h}:{st.m}:{st.s}.{st.cs}</span>
                    <span className="lap-total">{ft.h}:{ft.m}:{ft.s}.{ft.cs}</span>
                    {tag && <span className={`pill ${tag === 'fastest' ? 'pill-teal' : 'pill-danger'}`}>{tag}</span>}
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  )
}
