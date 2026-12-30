import { useState } from 'react'
import { QUIZ_QUESTIONS } from '../data/phase2Data'
import { useI18n } from '../contexts/I18nContext'

export default function QuizPanel({ progress, onSaveQuizResult, userLabel }) {
  const { t } = useI18n()
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [showCert, setShowCert] = useState(false)

  const total = QUIZ_QUESTIONS.length
  const answeredCount = Object.keys(answers).length

  const currentScore = QUIZ_QUESTIONS.reduce((acc, q) => {
    return acc + (answers[q.id] === q.answer ? 1 : 0)
  }, 0)

  const bestScore = Math.max(progress.quizScore || 0, submitted ? currentScore : 0)
  const bestPct = total > 0 ? Math.round((bestScore / total) * 100) : 0
  const badgeName =
    bestPct === 100 ? 'Cyber Guardian' : bestPct >= 66 ? 'Alert Defender' : 'Rookie Shield'

  const handleSelect = (questionId, optionIndex) => {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))
  }

  const handleSubmit = () => {
    setSubmitted(true)
    onSaveQuizResult(currentScore, total)
  }

  const handleRetake = () => {
    setAnswers({})
    setSubmitted(false)
    setShowCert(false)
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section className="cs-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <span className="cs-badge">Phase 2 - Quiz &amp; Badge</span>
            <h2 style={{ margin: '8px 0 4px' }}>{t('quiz')} Challenge</h2>
            <p className="cs-muted" style={{ margin: 0 }}>
              Answered: {answeredCount}/{total} | Best score: {bestScore}/{total} ({bestPct}%)
            </p>
          </div>
          <span className="cs-badge">Badge: {badgeName}</span>
        </div>

        <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
          {QUIZ_QUESTIONS.map((q, idx) => {
            const chosen = answers[q.id]
            const isCorrect = chosen === q.answer

            return (
              <article key={q.id} className="cs-card">
                <p style={{ margin: '0 0 10px', fontWeight: 700 }}>
                  Q{idx + 1}. {q.question}
                </p>

                <div style={{ display: 'grid', gap: 8 }}>
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx
                    let borderColor = 'var(--border)'
                    let background = 'var(--card-solid)'

                    if (submitted && optIdx === q.answer) {
                      borderColor = '#10b981'
                      background = 'rgba(16, 185, 129, 0.14)'
                    } else if (submitted && selected && !isCorrect) {
                      borderColor = '#ef4444'
                      background = 'rgba(239, 68, 68, 0.14)'
                    } else if (selected) {
                      borderColor = 'var(--accent)'
                      background = 'var(--pill-bg)'
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelect(q.id, optIdx)}
                        style={{
                          textAlign: 'left',
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: `1px solid ${borderColor}`,
                          background,
                          color: 'var(--text)',
                          font: 'inherit',
                          cursor: submitted ? 'default' : 'pointer'
                        }}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>

                {submitted && (
                  <p className="cs-muted" style={{ margin: '10px 0 0', fontSize: 13 }}>
                    {isCorrect ? 'Correct: ' : 'Review: '}
                    {q.explanation}
                  </p>
                )}
              </article>
            )
          })}
        </div>

        <div className="cs-tabs-row" style={{ marginTop: 16, marginBottom: 0 }}>
          {!submitted ? (
            <button
              type="button"
              className="cs-primary-btn"
              disabled={answeredCount < total}
              onClick={handleSubmit}
              style={{ opacity: answeredCount < total ? 0.6 : 1 }}
            >
              Submit Quiz ({answeredCount}/{total})
            </button>
          ) : (
            <>
              <button type="button" className="cs-ghost-btn" onClick={handleRetake}>
                Retake Quiz
              </button>
              <button
                type="button"
                className="cs-primary-btn"
                onClick={() => setShowCert((prev) => !prev)}
              >
                {showCert ? 'Hide Certificate' : 'View Certificate'}
              </button>
            </>
          )}
        </div>
      </section>

      {showCert && (
        <section
          className="cs-card"
          style={{
            border: '2px solid var(--accent)',
            textAlign: 'center',
            padding: 24
          }}
        >
          <span className="cs-badge">CyberShield Completion Record</span>
          <h3 style={{ margin: '12px 0 6px', fontSize: 24 }}>Certificate of Scam Awareness</h3>
          <p className="cs-muted" style={{ margin: '0 0 12px' }}>
            Awarded to <strong>{userLabel || 'CyberShield Learner'}</strong>
          </p>
          <p style={{ margin: '0 0 16px', fontWeight: 700 }}>
            Score: {currentScore}/{total} • Earned Badge: {badgeName}
          </p>
          <button type="button" className="cs-ghost-btn" onClick={() => window.print()}>
            Print / Save as PDF
          </button>
        </section>
      )}
    </div>
  )
}