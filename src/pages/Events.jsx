import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, Check, X, CalendarClock, BookOpen, PenSquare, GraduationCap, Users } from 'lucide-react'
import { useCollection } from '../hooks/useCollection'
import '../styles/events.css'

const CATEGORIES = {
  class: { label: 'Class', icon: Users, color: '#5eead4' },
  assignment: { label: 'Assignment', icon: PenSquare, color: '#ffb454' },
  exam: { label: 'Exam', icon: GraduationCap, color: '#ff6b6b' },
  study: { label: 'Study session', icon: BookOpen, color: '#a78bfa' },
}

const emptyForm = { title: '', date: '', time: '', category: 'study', notes: '' }

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export default function Events() {
  const { items, add, update, remove } = useCollection('events')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('upcoming')

  const openNew = () => {
    setForm({ ...emptyForm, date: todayStr() })
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (ev) => {
    setForm({ title: ev.title, date: ev.date, time: ev.time, category: ev.category, notes: ev.notes || '' })
    setEditingId(ev.id)
    setShowForm(true)
  }

  const submit = (e) => {
    e.preventDefault()
    if (!form.title || !form.date) return
    if (editingId) update(editingId, form)
    else add({ ...form, completed: false })
    setShowForm(false)
    setForm(emptyForm)
    setEditingId(null)
  }

  const today = todayStr()
  const filtered = useMemo(() => {
    let list = [...items]
    if (filter === 'today') list = list.filter((e) => e.date === today)
    else if (filter === 'upcoming') list = list.filter((e) => e.date >= today && !e.completed)
    else if (filter === 'completed') list = list.filter((e) => e.completed)
    return list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  }, [items, filter, today])

  const grouped = useMemo(() => {
    const map = {}
    filtered.forEach((e) => {
      map[e.date] = map[e.date] || []
      map[e.date].push(e)
    })
    return Object.entries(map)
  }, [filtered])

  const counts = {
    upcoming: items.filter((e) => e.date >= today && !e.completed).length,
    today: items.filter((e) => e.date === today).length,
    completed: items.filter((e) => e.completed).length,
  }

  return (
    <div className="events-page">
      <div className="events-toolbar">
        <div className="events-filters">
          {['upcoming', 'today', 'completed', 'all'].map((f) => (
            <button key={f} className={`filter-chip ${filter === f ? 'filter-chip-active' : ''}`} onClick={() => setFilter(f)}>
              {f[0].toUpperCase() + f.slice(1)}
              {f !== 'all' && counts[f] > 0 && <span className="filter-count">{counts[f]}</span>}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          <Plus size={16} /> New event
        </button>
      </div>

      {grouped.length === 0 ? (
        <div className="events-empty glass-card">
          <CalendarClock size={26} />
          <h3>Nothing here yet</h3>
          <p>Schedule your classes, assignments, and study sessions to keep the week in view.</p>
          <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Add your first event</button>
        </div>
      ) : (
        <div className="events-list">
          {grouped.map(([date, evs]) => (
            <div key={date} className="events-group">
              <div className="events-date-label">{formatDateLabel(date, today)}</div>
              <div className="events-cards">
                <AnimatePresence initial={false}>
                  {evs.map((ev) => {
                    const cat = CATEGORIES[ev.category] || CATEGORIES.study
                    const Icon = cat.icon
                    return (
                      <motion.div
                        layout
                        key={ev.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className={`event-card glass-card ${ev.completed ? 'event-done' : ''}`}
                      >
                        <button
                          className={`event-check ${ev.completed ? 'event-check-on' : ''}`}
                          onClick={() => update(ev.id, { completed: !ev.completed })}
                          aria-label="Toggle complete"
                          style={{ '--cat-color': cat.color }}
                        >
                          {ev.completed && <Check size={13} strokeWidth={3} />}
                        </button>

                        <div className="event-icon" style={{ color: cat.color, background: `${cat.color}1f` }}>
                          <Icon size={16} />
                        </div>

                        <div className="event-body">
                          <div className="event-title">{ev.title}</div>
                          <div className="event-meta">
                            {ev.time && <span>{formatTime(ev.time)}</span>}
                            <span className="event-cat">{cat.label}</span>
                          </div>
                          {ev.notes && <p className="event-notes">{ev.notes}</p>}
                        </div>

                        <div className="event-actions">
                          <button className="btn btn-icon" onClick={() => openEdit(ev)} aria-label="Edit"><Pencil size={14} /></button>
                          <button className="btn btn-icon" onClick={() => remove(ev.id)} aria-label="Delete"><Trash2 size={14} /></button>
                        </div>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)}>
            <motion.form
              className="modal-card glass-card"
              onClick={(e) => e.stopPropagation()}
              onSubmit={submit}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="modal-head">
                <h3>{editingId ? 'Edit event' : 'New event'}</h3>
                <button type="button" className="btn btn-icon" onClick={() => setShowForm(false)}><X size={16} /></button>
              </div>

              <label className="form-label">Title
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Linear Algebra lecture" required autoFocus />
              </label>

              <div className="form-row">
                <label className="form-label">Date
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                </label>
                <label className="form-label">Time
                  <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </label>
              </div>

              <label className="form-label">Category
                <div className="cat-picker">
                  {Object.entries(CATEGORIES).map(([key, c]) => (
                    <button
                      type="button"
                      key={key}
                      className={`cat-chip ${form.category === key ? 'cat-chip-active' : ''}`}
                      style={{ '--cat-color': c.color }}
                      onClick={() => setForm({ ...form, category: key })}
                    >
                      <c.icon size={14} /> {c.label}
                    </button>
                  ))}
                </div>
              </label>

              <label className="form-label">Notes
                <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional details, room number, chapters to review…" />
              </label>

              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Save changes' : 'Add event'}</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function formatTime(t) {
  const [h, m] = t.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

function formatDateLabel(dateStr, today) {
  const d = new Date(dateStr + 'T00:00:00')
  const t = new Date(today + 'T00:00:00')
  const diffDays = Math.round((d - t) / 86400000)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Tomorrow'
  if (diffDays === -1) return 'Yesterday'
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}
