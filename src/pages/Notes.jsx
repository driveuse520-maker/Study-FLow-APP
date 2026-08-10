import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, NotebookPen, Layers, Shuffle, RotateCw, X } from 'lucide-react'
import { useCollection } from '../hooks/useCollection'
import '../styles/notes.css'

export default function Notes() {
  const [tab, setTab] = useState('notes')
  return (
    <div className="notes-page">
      <div className="notes-tabs">
        <button className={`tab-btn ${tab === 'notes' ? 'tab-active' : ''}`} onClick={() => setTab('notes')}>
          <NotebookPen size={15} /> Notes
        </button>
        <button className={`tab-btn ${tab === 'cards' ? 'tab-active' : ''}`} onClick={() => setTab('cards')}>
          <Layers size={15} /> Flashcards
        </button>
      </div>
      {tab === 'notes' ? <NotesTab /> : <FlashcardsTab />}
    </div>
  )
}

function NotesTab() {
  const { items, add, remove } = useCollection('notes')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tags, setTags] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    add({ title, body, tags: tags.split(',').map((t) => t.trim()).filter(Boolean) })
    setTitle(''); setBody(''); setTags('')
  }

  return (
    <div className="notes-grid">
      <form className="glass-card note-form" onSubmit={submit}>
        <input type="text" placeholder="Note title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <textarea rows={5} placeholder="Write it down…" value={body} onChange={(e) => setBody(e.target.value)} />
        <input type="text" placeholder="Tags, comma separated" value={tags} onChange={(e) => setTags(e.target.value)} />
        <button className="btn btn-primary" type="submit"><Plus size={15} /> Add note</button>
      </form>

      <div className="note-list">
        <AnimatePresence initial={false}>
          {items.length === 0 && (
            <div className="notes-empty glass-card">
              <NotebookPen size={22} />
              <p>Notes you jot down between classes will show up here.</p>
            </div>
          )}
          {items.map((n) => (
            <motion.div
              layout
              key={n.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card note-card"
            >
              <div className="note-card-head">
                <h4>{n.title}</h4>
                <button className="btn btn-icon" onClick={() => remove(n.id)} aria-label="Delete note"><Trash2 size={13} /></button>
              </div>
              {n.body && <p className="note-body">{n.body}</p>}
              {n.tags?.length > 0 && (
                <div className="note-tags">
                  {n.tags.map((t) => <span key={t} className="pill pill-teal">{t}</span>)}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

function FlashcardsTab() {
  const { items, add, remove } = useCollection('flashcards')
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [studyMode, setStudyMode] = useState(false)
  const [order, setOrder] = useState([])
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (!front.trim() || !back.trim()) return
    add({ front, back })
    setFront(''); setBack('')
  }

  const startStudy = () => {
    setOrder(shuffle(items.map((_, i) => i)))
    setPos(0)
    setFlipped(false)
    setStudyMode(true)
  }

  const next = () => {
    setFlipped(false)
    setTimeout(() => setPos((p) => (p + 1) % order.length), 150)
  }

  if (studyMode && items.length > 0) {
    const card = items[order[pos]]
    return (
      <div className="study-mode">
        <div className="study-top">
          <span className="pill pill-amber">{pos + 1} / {order.length}</span>
          <button className="btn btn-icon" onClick={() => setStudyMode(false)} aria-label="Exit study mode"><X size={16} /></button>
        </div>
        <div className="flip-card-wrap" onClick={() => setFlipped((f) => !f)}>
          <motion.div className="flip-card" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flip-face flip-front glass-card">
              <span className="flip-label">Question</span>
              <p>{card.front}</p>
              <span className="flip-hint">Tap to flip</span>
            </div>
            <div className="flip-face flip-back glass-card">
              <span className="flip-label">Answer</span>
              <p>{card.back}</p>
            </div>
          </motion.div>
        </div>
        <button className="btn btn-primary study-next" onClick={next}><RotateCw size={15} /> Next card</button>
      </div>
    )
  }

  return (
    <div className="notes-grid">
      <form className="glass-card note-form" onSubmit={submit}>
        <input type="text" placeholder="Front (question)" value={front} onChange={(e) => setFront(e.target.value)} required />
        <textarea rows={3} placeholder="Back (answer)" value={back} onChange={(e) => setBack(e.target.value)} required />
        <button className="btn btn-primary" type="submit"><Plus size={15} /> Add flashcard</button>
      </form>

      <div className="note-list">
        {items.length === 0 ? (
          <div className="notes-empty glass-card">
            <Layers size={22} />
            <p>Build a deck, then study it in flip-card mode.</p>
          </div>
        ) : (
          <>
            <button className="btn btn-primary" style={{ marginBottom: 12, width: '100%' }} onClick={startStudy}>
              <Shuffle size={15} /> Study this deck ({items.length} cards)
            </button>
            <AnimatePresence initial={false}>
              {items.map((c) => (
                <motion.div key={c.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-card note-card">
                  <div className="note-card-head">
                    <h4>{c.front}</h4>
                    <button className="btn btn-icon" onClick={() => remove(c.id)} aria-label="Delete card"><Trash2 size={13} /></button>
                  </div>
                  <p className="note-body">{c.back}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  )
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
