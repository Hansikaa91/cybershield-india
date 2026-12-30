import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useI18n } from '../contexts/I18nContext'

export default function AuthPanel() {
  const {
    user,
    isGuest,
    loading,
    isSupabaseConfigured,
    signUp,
    signIn,
    resetPassword,
    signOut,
    continueAsGuest
  } = useAuth()
  const { t } = useI18n()

  const [mode, setMode] = useState('login') // 'login' | 'signup' | 'forgot'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) {
    return <p className="text-sm text-slate-500">Checking session...</p>
  }

  if (user || isGuest) {
    return (
      <div className="space-y-3">
        <p className="text-sm">
          {user ? `Signed in as ${user.email}` : 'Active session: Guest mode'}
        </p>
        <button
          type="button"
          onClick={signOut}
          className="rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 px-3 py-1.5 text-sm"
        >
          Sign out
        </button>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)

    try {
      if (mode === 'login') {
        const { error: err } = await signIn(email, password)
        if (err) setError(err.message)
      } else if (mode === 'signup') {
        const { error: err } = await signUp(email, password)
        if (err) setError(err.message)
        else setMessage('Check your email to confirm your account.')
      } else {
        const { error: err } = await resetPassword(email)
        if (err) setError(err.message)
        else setMessage('Password reset link sent (if the email exists).')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4 max-w-md">
      {!isSupabaseConfigured && (
        <div className="rounded-md border border-amber-400 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-900 dark:text-amber-200">
          Supabase keys are still placeholders in .env. Guest mode works now; real login needs your project URL and publishable/anon key.
        </div>
      )}

      <div className="flex gap-2 text-xs">
        <button
          type="button"
          onClick={() => { setMode('login'); setError(''); setMessage('') }}
          className={`px-3 py-1.5 rounded-md border ${mode === 'login' ? 'bg-sky-600 text-white border-sky-600' : 'border-slate-300 dark:border-slate-700'}`}
        >
          {t('login')}
        </button>
        <button
          type="button"
          onClick={() => { setMode('signup'); setError(''); setMessage('') }}
          className={`px-3 py-1.5 rounded-md border ${mode === 'signup' ? 'bg-sky-600 text-white border-sky-600' : 'border-slate-300 dark:border-slate-700'}`}
        >
          {t('signup')}
        </button>
        <button
          type="button"
          onClick={() => { setMode('forgot'); setError(''); setMessage('') }}
          className={`px-3 py-1.5 rounded-md border ${mode === 'forgot' ? 'bg-sky-600 text-white border-sky-600' : 'border-slate-300 dark:border-slate-700'}`}
        >
          {t('forgotPassword')}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
        />
        {mode !== 'forgot' && (
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
          />
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-sky-600 text-white py-2 text-sm font-medium disabled:opacity-60"
        >
          {busy ? 'Please wait...' : mode === 'login' ? t('login') : mode === 'signup' ? t('signup') : t('forgotPassword')}
        </button>
      </form>

      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      {message && <p className="text-xs text-emerald-600 dark:text-emerald-400">{message}</p>}

      <button
        type="button"
        onClick={continueAsGuest}
        className="w-full rounded-md border border-slate-300 dark:border-slate-700 py-2 text-sm"
      >
        {t('guestMode')}
      </button>
    </div>
  )
}