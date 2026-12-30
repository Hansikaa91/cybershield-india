import { useState } from 'react'
import { analyzeLink, analyzeMessage, analyzeAppSafety } from '../utils/safetyChecks'

export default function SafetyCheckers() {
  const [mode, setMode] = useState('link')

  const [urlInput, setUrlInput] = useState('')
  const [urlResult, setUrlResult] = useState(null)

  const [msgInput, setMsgInput] = useState('')
  const [msgResult, setMsgResult] = useState(null)

  const [source, setSource] = useState('official_store')
  const [isSignedStore, setIsSignedStore] = useState(true)
  const [perms, setPerms] = useState([])
  const [appResult, setAppResult] = useState(null)

  const togglePerm = (perm) => {
    setPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    )
  }

  const renderResult = (res) => {
    if (!res) return null
    return (
      <div className="cs-card" style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <span className="cs-badge">{res.level}</span>
          <strong>Risk Index: {res.score}/100</strong>
        </div>
        <ul style={{ margin: '10px 0 0', paddingLeft: 18 }}>
          {res.reasons.map((r) => (
            <li key={r} className="cs-muted" style={{ marginBottom: 4 }}>
              {r}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section className="cs-card">
        <span className="cs-badge">Phase 3 - Rule-Based Triage</span>
        <h2 style={{ margin: '8px 0 4px' }}>Safety Checkers</h2>
        <p className="cs-muted" style={{ margin: 0 }}>
          Client-side heuristic checks only - no checker can guarantee a link, message, or app is 100% safe.
        </p>

        <div className="cs-tabs-row" style={{ marginTop: 14, marginBottom: 0 }}>
          <button
            type="button"
            className={`cs-tab-btn ${mode === 'link' ? 'active' : ''}`}
            onClick={() => setMode('link')}
          >
            Link Checker
          </button>
          <button
            type="button"
            className={`cs-tab-btn ${mode === 'message' ? 'active' : ''}`}
            onClick={() => setMode('message')}
          >
            Message Checker
          </button>
          <button
            type="button"
            className={`cs-tab-btn ${mode === 'app' ? 'active' : ''}`}
            onClick={() => setMode('app')}
          >
            App Safety Check
          </button>
        </div>
      </section>

      {mode === 'link' && (
        <section className="cs-card">
          <h3 style={{ marginTop: 0 }}>Link Checker</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste a URL (e.g., https://bit.ly/example)"
              style={{ flex: '1 1 260px' }}
            />
            <button
              type="button"
              className="cs-primary-btn"
              onClick={() => setUrlResult(analyzeLink(urlInput))}
            >
              Scan Link
            </button>
          </div>
          {renderResult(urlResult)}
        </section>
      )}

      {mode === 'message' && (
        <section className="cs-card">
          <h3 style={{ marginTop: 0 }}>Message Checker</h3>
          <textarea
            rows={4}
            value={msgInput}
            onChange={(e) => setMsgInput(e.target.value)}
            placeholder="Paste suspicious SMS, WhatsApp text, or email..."
            style={{
              width: '100%',
              font: 'inherit',
              borderRadius: 10,
              border: '1px solid var(--border)',
              padding: 10,
              background: 'var(--card-solid)',
              color: 'var(--text)'
            }}
          />
          <div style={{ marginTop: 10 }}>
            <button
              type="button"
              className="cs-primary-btn"
              onClick={() => setMsgResult(analyzeMessage(msgInput))}
            >
              Scan Message
            </button>
          </div>
          {renderResult(msgResult)}
        </section>
      )}

      {mode === 'app' && (
        <section className="cs-card">
          <h3 style={{ marginTop: 0 }}>App Safety Check</h3>
          <div style={{ display: 'grid', gap: 12 }}>
            <label style={{ display: 'grid', gap: 6 }}>
              <span>Install source</span>
              <select value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="official_store">Official App Store (Play Store / App Store)</option>
                <option value="browser_link">Downloaded from Browser / Link</option>
                <option value="sideload_apk">Manual APK Sideload</option>
              </select>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                checked={isSignedStore}
                onChange={(e) => setIsSignedStore(e.target.checked)}
              />
              <span>Verified developer / store listing</span>
            </label>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {[
                { id: 'accessibility', label: 'Accessibility Service' },
                { id: 'sms_read', label: 'SMS / Notification Read' },
                { id: 'overlay', label: 'Draw Over Other Apps' }
              ].map((item) => (
                <label key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={perms.includes(item.id)}
                    onChange={() => togglePerm(item.id)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div>
              <button
                type="button"
                className="cs-primary-btn"
                onClick={() =>
                  setAppResult(
                    analyzeAppSafety({ source, requestedPermissions: perms, isSignedStore })
                  )
                }
              >
                Check App Risk
              </button>
            </div>
          </div>
          {renderResult(appResult)}
        </section>
      )}
    </div>
  )
}