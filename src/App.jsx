import { useEffect, useState } from 'react'
import { ThemeProvider } from './contexts/ThemeContext'
import { I18nProvider, useI18n } from './contexts/I18nContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import AppShell from './components/AppShell'
import AuthPanel from './components/AuthPanel'
import ShieldGraphic from './components/ShieldGraphic'
import HomeDashboard from './components/HomeDashboard'
import LearnModules from './components/LearnModules'
import QuizPanel from './components/QuizPanel'
import ScamSimulator from './components/ScamSimulator'
import SafetyCheckers from './components/SafetyCheckers'
import EmergencyHelp from './components/EmergencyHelp'
import CommunityReports from './components/CommunityReports'
import CyberAssistant from './components/CyberAssistant'
import StartupSuite from './components/StartupSuite'

const PROGRESS_KEY = 'cybershield_phase2_progress_v1'
const DEFAULT_PROGRESS = {
  completedModules: [],
  quizScore: 0,
  quizTotal: 0,
  completedSimulations: []
}

function ShellPreview() {
  const [tab, setTab] = useState('home')
  const [privacyNote, setPrivacyNote] = useState('')
  const [progress, setProgress] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || 'null')
      return saved ? { ...DEFAULT_PROGRESS, ...saved } : DEFAULT_PROGRESS
    } catch {
      return DEFAULT_PROGRESS
    }
  })

  const { t } = useI18n()
  const { isSupabaseConfigured, user, isGuest } = useAuth()

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
    } catch {}
  }, [progress])

  const handleToggleModule = (moduleId) => {
    setProgress((prev) => {
      const exists = prev.completedModules.includes(moduleId)
      const completedModules = exists
        ? prev.completedModules.filter((id) => id !== moduleId)
        : [...prev.completedModules, moduleId]
      return { ...prev, completedModules }
    })
  }

  const handleSaveQuizResult = (score, total) => {
    setProgress((prev) => ({
      ...prev,
      quizScore: Math.max(prev.quizScore || 0, score),
      quizTotal: total
    }))
  }

  const handleCompleteSimulation = (scenarioId) => {
    setProgress((prev) => {
      if (prev.completedSimulations.includes(scenarioId)) return prev
      return {
        ...prev,
        completedSimulations: [...prev.completedSimulations, scenarioId]
      }
    })
  }

  const handleClearLocalData = () => {
    try {
      localStorage.removeItem(PROGRESS_KEY)
      localStorage.removeItem('cybershield_trusted_contacts_v1')
      localStorage.removeItem('cybershield_community_reports_v1')
      localStorage.removeItem('cybershield_guardians_v1')
      localStorage.removeItem('cybershield_evidence_vault_v1')
    } catch {}
    setProgress(DEFAULT_PROGRESS)
    setPrivacyNote('Cleared local progress, contacts, guardians, evidence vault, and reports.')
  }

  const userLabel = user?.email || (isGuest ? 'Guest User' : 'CyberShield Learner')

  return (
    <AppShell
      activeTab={
        ['checks', 'simulator', 'help', 'reports', 'assistant', 'startup'].includes(tab)
          ? 'learn'
          : tab
      }
      onTabChange={setTab}
    >
      <section className="cs-hero">
        <div>
          <span className="cs-badge">
            {isSupabaseConfigured ? 'Live Auth Ready' : 'Demo Mode'} -{' '}
            {user ? user.email : isGuest ? 'Guest' : 'Signed out'}
          </span>
          <h1>{t('appName')}</h1>
          <p className="cs-muted">
            {t('tagline')} - Multilingual scam defense with offline-first PWA support.
          </p>
          <div className="cs-tabs-row" style={{ marginTop: 14 }}>
            <button type="button" className="cs-primary-btn" onClick={() => setTab('checks')}>
              Safety Checkers
            </button>
            <button type="button" className="cs-ghost-btn" onClick={() => setTab('startup')}>
              Startup Suite
            </button>
            <button type="button" className="cs-ghost-btn" onClick={() => setTab('reports')}>
              Reports &amp; Admin
            </button>
            <button type="button" className="cs-ghost-btn" onClick={() => setTab('help')}>
              1930 / Help
            </button>
          </div>
        </div>
        <div className="cs-graphic-box">
          <ShieldGraphic size={156} />
        </div>
      </section>

      <div className="cs-tabs-row">
        {[
          { id: 'home', label: t('home') },
          { id: 'learn', label: t('learn') },
          { id: 'quiz', label: t('quiz') },
          { id: 'simulator', label: 'Simulator' },
          { id: 'checks', label: 'Checkers' },
          { id: 'help', label: 'Help / 1930' },
          { id: 'reports', label: 'Reports' },
          { id: 'assistant', label: 'Assistant' },
          { id: 'startup', label: 'Startup' },
          { id: 'profile', label: t('profile') }
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`cs-tab-btn ${tab === item.id ? 'active' : ''}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'home' && <HomeDashboard progress={progress} onNavigate={setTab} />}

      {tab === 'learn' && (
        <LearnModules
          completedModules={progress.completedModules}
          onToggleComplete={handleToggleModule}
        />
      )}

      {tab === 'quiz' && (
        <QuizPanel
          progress={progress}
          onSaveQuizResult={handleSaveQuizResult}
          userLabel={userLabel}
        />
      )}

      {tab === 'simulator' && (
        <ScamSimulator
          completedSimulations={progress.completedSimulations}
          onCompleteScenario={handleCompleteSimulation}
        />
      )}

      {tab === 'checks' && <SafetyCheckers />}

      {tab === 'help' && <EmergencyHelp />}

      {tab === 'reports' && <CommunityReports />}

      {tab === 'assistant' && <CyberAssistant />}

      {tab === 'startup' && <StartupSuite progress={progress} />}

      {tab === 'profile' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <section className="cs-card">
            <h2 style={{ marginTop: 0 }}>{t('profile')}</h2>
            <p className="cs-muted">
              Modules completed: {progress.completedModules.length} | Quiz best: {progress.quizScore}/
              {progress.quizTotal || 3} | Simulations: {progress.completedSimulations.length}
            </p>
            <AuthPanel />
          </section>

          <section className="cs-card">
            <h3 style={{ marginTop: 0 }}>Privacy &amp; Local Data Deletion</h3>
            <p className="cs-muted" style={{ margin: '0 0 12px' }}>
              Removes locally stored progress, contacts, guardians, evidence vault, and reports from this browser.
            </p>
            <button type="button" className="cs-ghost-btn" onClick={handleClearLocalData}>
              Delete Local Browser Data
            </button>
            {privacyNote && (
              <p className="cs-muted" style={{ margin: '10px 0 0', fontSize: 13 }}>
                {privacyNote}
              </p>
            )}
          </section>
        </div>
      )}
    </AppShell>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <ShellPreview />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}