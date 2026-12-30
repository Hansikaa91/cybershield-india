import { useEffect, useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { useI18n } from '../contexts/I18nContext'
import ShieldGraphic from './ShieldGraphic'

export default function AppShell({ children, activeTab = 'home', onTabChange }) {
  const { theme, toggleTheme } = useTheme()
  const { lang, setLang, t, languages } = useI18n()
  const [isOnline, setIsOnline] = useState(() => navigator.onLine)

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const navItems = [
    { id: 'home', label: t('home') },
    { id: 'learn', label: t('learn') },
    { id: 'quiz', label: t('quiz') },
    { id: 'profile', label: t('profile') }
  ]

  return (
    <div>
      {!isOnline && (
        <div style={{ background: '#f59e0b', color: '#0f172a', textAlign: 'center', padding: 6, fontSize: 12, fontWeight: 600 }}>
          {t('offlineBanner')}
        </div>
      )}

      <header className="cs-topbar">
        <div className="cs-topbar-inner">
          <div className="cs-brand">
            <ShieldGraphic size={30} />
            <span>{t('appName')}</span>
          </div>

          <div className="cs-controls">
            <select
              aria-label={t('language')}
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              {languages.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.native}
                </option>
              ))}
            </select>

            <button type="button" className="cs-ghost-btn" onClick={toggleTheme}>
              {theme === 'dark' ? t('lightMode') : t('darkMode')}
            </button>
          </div>
        </div>
      </header>

      <main className="cs-wrap">{children}</main>

      <nav className="cs-bottom-nav" aria-label="Primary navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange?.(item.id)}
            className={activeTab === item.id ? 'active' : ''}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  )
}