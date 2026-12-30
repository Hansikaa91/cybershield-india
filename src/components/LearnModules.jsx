import { useState } from 'react'
import { LEARN_MODULES } from '../data/phase2Data'
import { useI18n } from '../contexts/I18nContext'

export default function LearnModules({ completedModules, onToggleComplete }) {
  const { t } = useI18n()
  const [selectedId, setSelectedId] = useState(LEARN_MODULES[0].id)

  const activeModule = LEARN_MODULES.find((m) => m.id === selectedId) || LEARN_MODULES[0]
  const isCompleted = completedModules.includes(activeModule.id)

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section className="cs-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <span className="cs-badge">Phase 2 - Learn</span>
            <h2 style={{ margin: '8px 0 4px' }}>{t('learn')} Modules</h2>
            <p className="cs-muted" style={{ margin: 0 }}>
              Complete each module to boost your Personal Cyber Safety Score.
            </p>
          </div>
          <div style={{ fontWeight: 700 }}>
            {completedModules.length}/{LEARN_MODULES.length} Completed
          </div>
        </div>

        <div className="cs-grid-3" style={{ marginTop: 14, marginBottom: 0 }}>
          {LEARN_MODULES.map((mod) => {
            const done = completedModules.includes(mod.id)
            const active = mod.id === selectedId
            return (
              <article
                key={mod.id}
                className="cs-card"
                onClick={() => setSelectedId(mod.id)}
                style={{
                  cursor: 'pointer',
                  borderColor: active ? 'var(--accent)' : 'var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span className="cs-badge">{mod.level}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: done ? 'var(--accent-2)' : 'var(--muted)' }}>
                    {done ? 'Done' : `${mod.minutes} min`}
                  </span>
                </div>
                <h3 style={{ margin: '10px 0 6px' }}>{mod.title}</h3>
                <p className="cs-muted" style={{ margin: 0, fontSize: 13 }}>
                  +{mod.points} Safety Points
                </p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="cs-card">
        <span className="cs-badge">{activeModule.level} • {activeModule.minutes} min read</span>
        <h3 style={{ margin: '10px 0 8px' }}>{activeModule.title}</h3>
        <p style={{ margin: '0 0 12px', fontWeight: 600 }}>
          Golden Rule: {activeModule.keyRule}
        </p>
        <p className="cs-muted" style={{ margin: '0 0 14px' }}>
          Always pause before clicking links, installing APKs, or sending money under urgency. Verify through official apps or dial 1930 if someone threatens you.
        </p>
        <button
          type="button"
          className={isCompleted ? 'cs-ghost-btn' : 'cs-primary-btn'}
          onClick={() => onToggleComplete(activeModule.id)}
        >
          {isCompleted ? 'Completed (Click to Undo)' : 'Mark Module as Completed'}
        </button>
      </section>
    </div>
  )
}