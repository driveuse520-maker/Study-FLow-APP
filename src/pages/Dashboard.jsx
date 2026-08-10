import { useMemo } from 'react'
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts'
import { CalendarClock, Flame, BookOpen, Timer, ArrowRight } from 'lucide-react'
import { useCollection } from '../hooks/useCollection'
import { useAuth } from '../context/AuthContext'
import '../styles/dashboard.css'

export default function Dashboard({ goTo }) {
  const { user } = useAuth()
  const { items: events } = useCollection('events')
  const { items: sessions } = useCollection('pomodoroSessions')
  const { items: notes } = useCollection('notes')

  const today = new Date().toISOString().slice(0, 10)
  const upcoming = events
    .filter((e) => e.date >= today && !e.completed)
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
    .slice(0, 4)

  const totalFocusMin = sessions.reduce((sum, s) => sum + (s.minutes || 0), 0)

  const weekData = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      const label = d.toLocaleDateString(undefined, { weekday: 'short' })
      const minutes = sessions
        .filter((s) => (s.completedAt || '').slice(0, 10) === key)
        .reduce((sum, s) => sum + (s.minutes || 0), 0)
      days.push({ label, minutes })
    }
    return days
  }, [sessions])

  const streak = useMemo(() => {
    let count = 0
    for (let i = 0; i < 60; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      const has = sessions.some((s) => (s.completedAt || '').slice(0, 10) === key)
      if (has) count++
      else if (i > 0) break
      else continue
    }
    return count
  }, [sessions])

  const greetName = user?.displayName?.split(' ')[0] || 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="dash-page">
      <div className="dash-hero glass-card">
        <div>
          <h2>{greeting}, {greetName}.</h2>
          <p>{upcoming.length > 0 ? `You have ${upcoming.length} thing${upcoming.length > 1 ? 's' : ''} coming up.` : 'Nothing scheduled — a good time to get ahead.'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => goTo('pomodoro')}><Timer size={15} /> Start focusing</button>
      </div>

      <div className="dash-stats">
        <StatCard icon={Flame} label="Day streak" value={streak} accent="amber" />
        <StatCard icon={Timer} label="Minutes focused" value={totalFocusMin} accent="teal" />
        <StatCard icon={CalendarClock} label="Upcoming events" value={upcoming.length} accent="amber" />
        <StatCard icon={BookOpen} label="Saved notes" value={notes.length} accent="teal" />
      </div>

      <div className="dash-grid">
        <div className="glass-card dash-chart">
          <h3>Focus minutes — last 7 days</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weekData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e222d" vertical={false} />
              <XAxis dataKey="label" stroke="#565b6e" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(255,180,84,0.06)' }}
                contentStyle={{ background: '#1b1f2a', border: '1px solid #262b38', borderRadius: 10, fontSize: 12 }}
                labelStyle={{ color: '#8b8fa3' }}
              />
              <Bar dataKey="minutes" radius={[6, 6, 0, 0]} fill="#ffb454" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card dash-upcoming">
          <div className="dash-upcoming-head">
            <h3>Coming up</h3>
            <button className="dash-link" onClick={() => goTo('events')}>View all <ArrowRight size={13} /></button>
          </div>
          {upcoming.length === 0 ? (
            <p className="dash-empty-text">Your schedule is clear. Add an event to see it here.</p>
          ) : (
            <ul className="dash-upcoming-list">
              {upcoming.map((e) => (
                <li key={e.id}>
                  <span className="dash-up-date">{new Date(e.date + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  <span className="dash-up-title">{e.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className={`glass-card stat-card stat-${accent}`}>
      <Icon size={18} />
      <div>
        <div className="stat-value mono">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  )
}
