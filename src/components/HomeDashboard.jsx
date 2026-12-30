import { SAFETY_ALERTS, LEARN_MODULES, QUIZ_QUESTIONS } from '../data/phase2Data'
import { useI18n } from '../contexts/I18nContext'

export default function HomeDashboard({ progress, onNavigate }) {
  const { t } = useI18n()

  const completedCount = progress.completedModules.length
  const totalModules = LEARN_MODULES.length
  const quizPct =
    progress.quizTotal > 0 ? Math.round((progress.quizScore / progress.quizTotal) * 100) : 0
  const simCount = progress.completedSimulations.length

  const rawScore =
    35 +
    Math.round((completedCount / totalModules) * 25) +
    Math.round((quizPct / 100) * 25) +
    Math.min(15, simCount * 8)
  const safetyScore = Math.min(100, rawScore)

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section className="cs-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <span className="cs-badge">Phase 2 - Safety Radar</span>
            <h2 style={{ margin: '8px 0 4px' }}>Personal Cyber Safety Score</h2>
            <p className="cs-muted" style={{ margin: 0 }}>
              Updates as you finish modules, quizzes ({QUIZ_QUESTIONS.length} Qs), and scam simulations.
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1 }}>{safetyScore}/100</div>
            <div className="cs-muted" style={{ fontSize: 12, marginTop: 4 }}>
              {safetyScore >= 80 ? 'Strong Shield' : safetyScore >= 55 ? 'Building Defense' : 'Needs Review'}
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 14,
            height: 10,
            borderRadius: 999,
            background: 'rgba(148, 163, 184, 0.22)',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              width: `${safetyScore}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--accent), var(--accent-2))',
              transition: 'width 240ms ease'
            }}
          />
        </div>

        <div className="cs-tabs-row" style={{ marginTop: 14, marginBottom: 0 }}>
          <button type="button" className="cs-primary-btn" onClick={() => onNavigate('learn')}>
            Start {t('learn')} ({completedCount}/{totalModules})
          </button>
          <button type="button" className="cs-ghost-btn" onClick={() => onNavigate('quiz')}>
            Take {t('quiz')}
          </button>
          <button type="button" className="cs-ghost-btn" onClick={() => onNavigate('simulator')}>
            Scam Simulator
          </button>
        </div>
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>Active Scam Alerts</h3>
        <div className="cs-grid-3" style={{ marginBottom: 0 }}>
          {SAFETY_ALERTS.map((alert) => (
            <article key={alert.id} className="cs-card">
              <span className="cs-badge">{alert.severity} Risk</span>
              <h4 style={{ margin: '8px 0 6px' }}>{alert.title}</h4>
              <p className="cs-muted" style={{ margin: '0 0 8px' }}>{alert.summary}</p>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>{alert.action}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}