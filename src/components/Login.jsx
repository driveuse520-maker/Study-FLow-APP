import { useState } from 'react'
import { motion } from 'framer-motion'
import { Flame, Mail, Lock, User, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import '../styles/login.css'

export default function Login({ onGuest }) {
  const { login, signup, loginWithGoogle } = useAuth()
  const [mode, setMode] = useState('login') // login | signup
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') await login(email, password)
      else await signup(name, email, password)
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  const google = async () => {
    setError('')
    setBusy(true)
    try {
      await loginWithGoogle()
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-screen">
      <div className="login-ambient" />
      <motion.div
        className="login-card glass-card"
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="login-brand">
          <div className="brand-mark"><Flame size={18} /></div>
          <div>
            <div className="brand-name" style={{ fontSize: 17 }}>StudyFlow</div>
            <div className="brand-tag">focus, tracked</div>
          </div>
        </div>

        <h1 className="login-title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="login-sub">
          {mode === 'login' ? 'Sign in to pick up where you left off.' : 'Set up your desk in a few seconds.'}
        </p>

        <form onSubmit={submit} className="login-form">
          {mode === 'signup' && (
            <label className="field">
              <User size={15} />
              <input type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
          )}
          <label className="field">
            <Mail size={15} />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">
            <Lock size={15} />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </label>

          {error && <div className="login-error">{error}</div>}

          <button className="btn btn-primary login-submit" type="submit" disabled={busy}>
            {busy ? <Loader2 size={16} className="spin-icon" /> : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="login-divider"><span>or</span></div>

        <button className="btn login-google" onClick={google} disabled={busy}>
          <GoogleIcon /> Continue with Google
        </button>

        <button className="login-guest" onClick={onGuest}>
          Continue without an account →
        </button>

        <p className="login-switch">
          {mode === 'login' ? (
            <>New here? <button type="button" onClick={() => setMode('signup')}>Create an account</button></>
          ) : (
            <>Already have an account? <button type="button" onClick={() => setMode('login')}>Sign in</button></>
          )}
        </p>
      </motion.div>
    </div>
  )
}

function friendlyError(err) {
  const code = err?.code || ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return 'Email or password is incorrect.'
  }
  if (code.includes('email-already-in-use')) return 'That email already has an account — try signing in.'
  if (code.includes('weak-password')) return 'Use a password with at least 6 characters.'
  if (code.includes('api-key') || code.includes('configuration-not-found') || code.includes('invalid-api-key')) {
    return "Firebase isn't configured yet — see FIREBASE_SETUP.md, or continue without an account for now."
  }
  return 'Something went wrong. Please try again.'
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.5 0 10.4-1.9 14.3-5.1l-6.6-5.6C29.6 35.5 26.9 36.5 24 36.5c-5.2 0-9.6-3.3-11.3-7.9l-6.6 5.1C9.6 39.6 16.3 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.6 5.6C41.4 36.1 44 30.5 44 24c0-1.3-.1-2.7-.4-3.5z"/>
    </svg>
  )
}
