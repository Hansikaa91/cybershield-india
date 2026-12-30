import { useState } from 'react'
import { SIMULATOR_SCENARIOS } from '../data/phase2Data'

export default function ScamSimulator({ completedSimulations, onCompleteScenario }) {
  const [selectedId, setSelectedId] = useState(SIMULATOR_SCENARIOS[0].id)
  const [pickedByScenario, setPickedByScenario] = useState({})

  const active =
    SIMULATOR_SCENARIOS.find((item) => item.id === selectedId) || SIMULATOR_SCENARIOS[0]
  const picked = pickedByScenario[active.id]
  const isDone = completedSimulations.includes(active.id)

  const handleChoice = (choice, idx) => {
    setPickedByScenario((prev) => ({
      ...prev,
      [active.id]: { idx, safe: choice.safe, feedback: choice.feedback }
    }))
    if (choice.safe) {
      onCompleteScenario(active.id)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section className="cs-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap'
          }}
        >
          <div>
            <span className="cs-badge">Phase 2 - Simulator</span>
            <h2 style={{ margin: '8px 0 4px' }}>Interactive Scam Simulator</h2>
            <p className="cs-muted" style={{ margin: 0 }}>
              Pick the safe response in each scenario to lock in simulation points.
            </p>
          </div>
          <div style={{ fontWeight: 700 }}>
            {completedSimulations.length}/{SIMULATOR_SCENARIOS.length} Cleared
          </div>
        </div>

        <div className="cs-tabs-row" style={{ marginTop: 14, marginBottom: 0 }}>
          {SIMULATOR_SCENARIOS.map((item, index) => {
            const done = completedSimulations.includes(item.id)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`cs-tab-btn ${item.id === active.id ? 'active' : ''}`}
              >
                Scenario {index + 1} {done ? '(Cleared)' : ''}
              </button>
            )
          })}
        </div>
      </section>

      <section className="cs-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <span className="cs-badge">{active.sender}</span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: isDone ? 'var(--accent-2)' : 'var(--muted)'
            }}
          >
            {isDone ? 'Cleared' : 'Pending'}
          </span>
        </div>

        <p style={{ margin: '14px 0', fontSize: 16, fontWeight: 600, lineHeight: 1.5 }}>
          {active.prompt}
        </p>

        <div style={{ display: 'grid', gap: 10 }}>
          {active.choices.map((choice, idx) => {
            const isSelected = picked?.idx === idx
            let borderColor = 'var(--border)'
            let background = 'var(--card-solid)'

            if (isSelected) {
              borderColor = choice.safe ? '#10b981' : '#ef4444'
              background = choice.safe
                ? 'rgba(16, 185, 129, 0.14)'
                : 'rgba(239, 68, 68, 0.14)'
            }

            return (
              <button
                key={choice.label}
                type="button"
                onClick={() => handleChoice(choice, idx)}
                style={{
                  textAlign: 'left',
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  background,
                  color: 'var(--text)',
                  font: 'inherit',
                  cursor: 'pointer'
                }}
              >
                {choice.label}
              </button>
            )
          })}
        </div>

        {picked && (
          <div
            className="cs-card"
            style={{
              marginTop: 14,
              borderColor: picked.safe ? '#10b981' : '#ef4444'
            }}
          >
            <strong>{picked.safe ? 'Safe Decision: ' : 'Watch Out: '}</strong>
            <span>{picked.feedback}</span>
          </div>
        )}
      </section>
    </div>
  )
}