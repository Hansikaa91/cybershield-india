import { useEffect, useState } from 'react'

const GUARDIANS_KEY = 'cybershield_guardians_v1'
const VAULT_KEY = 'cybershield_evidence_vault_v1'

const VOICE_LANG_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN'
}

export default function StartupSuite({ progress }) {
  const [waText, setWaText] = useState(
    'Suspicious UPI/KYC message: "Your account will be blocked in 2 hours. Click bit.ly/verify"'
  )
  const [waVerdict, setWaVerdict] = useState('High Risk - Do not click or share OTP')

  const [guardians, setGuardians] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GUARDIANS_KEY) || '[]')
      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }
  })
  const [gName, setGName] = useState('')
  const [gPhone, setGPhone] = useState('')
  const [alertDraft, setAlertDraft] = useState('')

  const [voiceLang, setVoiceLang] = useState('en')
  const [voiceText, setVoiceText] = useState('')
  const [voiceStatus, setVoiceStatus] = useState('Ready for speech input or playback.')

  const [vault, setVault] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(VAULT_KEY) || 'null')
      return (
        saved || {
          incidentTime: '',
          suspectNumber: '',
          upiRef: '',
          amount: '',
          ackNumber: ''
        }
      )
    } catch {
      return { incidentTime: '', suspectNumber: '', upiRef: '', amount: '', ackNumber: '' }
    }
  })

  const [dpdpChecks, setDpdpChecks] = useState({
    notice: true,
    minimization: true,
    erasure: true,
    breachPlan: false
  })

  useEffect(() => {
    try {
      localStorage.setItem(GUARDIANS_KEY, JSON.stringify(guardians))
    } catch {}
  }, [guardians])

  useEffect(() => {
    try {
      localStorage.setItem(VAULT_KEY, JSON.stringify(vault))
    } catch {}
  }, [vault])

  const scoreForwardText = () => {
    const lower = waText.toLowerCase()
    const risky = /(otp|pin|cvv|apk|arrest|cbi|customs|bit\.ly|tinyurl|blocked|refund)/.test(lower)
    setWaVerdict(
      risky
        ? 'High Risk - Red flags detected (OTP/link/urgency/authority).'
        : 'Low Flag in text - Still verify sender via official app.'
    )
  }

  const addGuardian = (e) => {
    e.preventDefault()
    if (!gName.trim() || !gPhone.trim()) return
    setGuardians((prev) => [...prev, { id: Date.now(), name: gName.trim(), phone: gPhone.trim() }])
    setGName('')
    setGPhone('')
  }

  const triggerGuardianAlert = () => {
    const names = guardians.map((g) => `${g.name} (${g.phone})`).join(', ') || 'No guardians added yet'
    setAlertDraft(
      `GUARDIAN ALERT DRAFT -> Notify: ${names}. Context: Possible scam/digital-arrest check. Action: Hang up, do not transfer money, call 1930.`
    )
  }

  const startVoiceListen = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRec) {
      setVoiceStatus('Speech recognition not supported in this browser; type or paste text below.')
      return
    }
    const rec = new SpeechRec()
    rec.lang = VOICE_LANG_MAP[voiceLang] || 'en-IN'
    rec.interimResults = false
    setVoiceStatus(`Listening (${rec.lang})...`)
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || ''
      setVoiceText(transcript)
      setVoiceStatus('Captured speech transcript.')
    }
    rec.onerror = () => setVoiceStatus('Could not capture audio; check mic permission.')
    rec.start()
  }

  const speakGuidance = () => {
    if (!('speechSynthesis' in window)) {
      setVoiceStatus('Text-to-speech is not available in this browser.')
      return
    }
    const sample =
      voiceText.trim() ||
      'Stay calm. Hang up suspicious calls, never share OTP or UPI PIN, and call 1930.'
    const utter = new SpeechSynthesisUtterance(sample)
    utter.lang = VOICE_LANG_MAP[voiceLang] || 'en-IN'
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utter)
    setVoiceStatus(`Playing audio guidance (${utter.lang}).`)
  }

  const downloadEvidenceTxt = () => {
    const content = [
      'CYBERSHIELD - GOLDEN HOUR EVIDENCE PACK',
      `Generated: ${new Date().toLocaleString()}`,
      `Incident Time: ${vault.incidentTime || 'N/A'}`,
      `Suspect Number / Handle: ${vault.suspectNumber || 'N/A'}`,
      `UPI / Bank Ref (UTR): ${vault.upiRef || 'N/A'}`,
      `Amount Involved: ${vault.amount || 'N/A'}`,
      `1930 / Portal Ack No.: ${vault.ackNumber || 'N/A'}`,
      `Progress Snapshot: Modules ${progress.completedModules.length}, Quiz ${progress.quizScore}/${progress.quizTotal || 3}`,
      'Next Steps: Contact bank immediately, call 1930, file on cybercrime.gov.in.'
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cybershield-evidence-pack.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `CyberShield Check:\n${waText}\nVerdict: ${waVerdict}`
  )}`

  const dpdpCount = Object.values(dpdpChecks).filter(Boolean).length

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section className="cs-card">
        <span className="cs-badge">Phase 6 - Startup Expansion Pack</span>
        <h2 style={{ margin: '8px 0 4px' }}>CyberShield Pro &amp; Startup Modules</h2>
        <p className="cs-muted" style={{ margin: 0 }}>
          Demo-ready prototypes for WhatsApp forwarding, Family Shield, Voice Triage, Evidence Vault, Threat-Intel hooks, and Campus/DPDP readiness.
        </p>
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>1. WhatsApp / SMS Forward-to-Check</h3>
        <textarea
          rows={2}
          value={waText}
          onChange={(e) => setWaText(e.target.value)}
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
        <div className="cs-tabs-row" style={{ marginTop: 10, marginBottom: 8 }}>
          <button type="button" className="cs-primary-btn" onClick={scoreForwardText}>
            Score Forwarded Text
          </button>
          <a
            className="cs-ghost-btn"
            href={waShareUrl}
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: 'none' }}
          >
            Share Verdict on WhatsApp
          </a>
        </div>
        <p className="cs-muted" style={{ margin: 0, fontWeight: 600 }}>{waVerdict}</p>
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>2. Family Shield Mode (Guardian Alerts)</h3>
        <form onSubmit={addGuardian} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <input
            type="text"
            value={gName}
            onChange={(e) => setGName(e.target.value)}
            placeholder="Guardian name (e.g., Parent)"
            style={{ flex: '1 1 160px' }}
          />
          <input
            type="tel"
            value={gPhone}
            onChange={(e) => setGPhone(e.target.value)}
            placeholder="Phone number"
            style={{ flex: '1 1 150px' }}
          />
          <button type="submit" className="cs-primary-btn">Add Guardian</button>
        </form>
        <p className="cs-muted" style={{ margin: '0 0 10px', fontSize: 13 }}>
          Active guardians: {guardians.length ? guardians.map((g) => g.name).join(', ') : 'None'}
        </p>
        <button type="button" className="cs-ghost-btn" onClick={triggerGuardianAlert}>
          Preview Guardian Panic Alert
        </button>
        {alertDraft && (
          <p style={{ margin: '10px 0 0', fontSize: 13, fontWeight: 600 }}>{alertDraft}</p>
        )}
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>3. Voice-First Scam Triage (EN / HI / KN)</h3>
        <div className="cs-tabs-row" style={{ marginBottom: 10 }}>
          <select value={voiceLang} onChange={(e) => setVoiceLang(e.target.value)}>
            <option value="en">English (en-IN)</option>
            <option value="hi">Hindi (hi-IN)</option>
            <option value="kn">Kannada (kn-IN)</option>
          </select>
          <button type="button" className="cs-primary-btn" onClick={startVoiceListen}>
            Speak Scam Call
          </button>
          <button type="button" className="cs-ghost-btn" onClick={speakGuidance}>
            Play Safe Guidance
          </button>
        </div>
        <input
          type="text"
          value={voiceText}
          onChange={(e) => setVoiceText(e.target.value)}
          placeholder="Transcript or guidance text to read aloud..."
          style={{ width: '100%' }}
        />
        <p className="cs-muted" style={{ margin: '8px 0 0', fontSize: 13 }}>{voiceStatus}</p>
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>4. Golden Hour Evidence Vault (1930 Prep)</h3>
        <div className="cs-grid-3" style={{ marginBottom: 10 }}>
          <input
            type="text"
            value={vault.incidentTime}
            onChange={(e) => setVault((v) => ({ ...v, incidentTime: e.target.value }))}
            placeholder="Time of incident"
          />
          <input
            type="text"
            value={vault.suspectNumber}
            onChange={(e) => setVault((v) => ({ ...v, suspectNumber: e.target.value }))}
            placeholder="Caller / UPI handle"
          />
          <input
            type="text"
            value={vault.upiRef}
            onChange={(e) => setVault((v) => ({ ...v, upiRef: e.target.value }))}
            placeholder="UTR / Ref number"
          />
          <input
            type="text"
            value={vault.amount}
            onChange={(e) => setVault((v) => ({ ...v, amount: e.target.value }))}
            placeholder="Amount (INR)"
          />
          <input
            type="text"
            value={vault.ackNumber}
            onChange={(e) => setVault((v) => ({ ...v, ackNumber: e.target.value }))}
            placeholder="1930 / Portal Ack No."
          />
        </div>
        <button type="button" className="cs-primary-btn" onClick={downloadEvidenceTxt}>
          Download Evidence Pack (.txt)
        </button>
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>5. Threat-Intel API &amp; Browser Extension Architecture</h3>
        <p className="cs-muted" style={{ margin: 0 }}>
          Production roadmap: route URL/APK reputation lookups through a Supabase Edge Function (keeping API keys off the client), pair with verified community reports, and ship a lightweight Manifest V3 extension + Android Share-Sheet target.
        </p>
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>6. Campus / B2B Readiness &amp; DPDP 2023 Checklist ({dpdpCount}/4)</h3>
        <div style={{ display: 'grid', gap: 8 }}>
          {[
            ['notice', 'Clear consent notice & purpose limitation'],
            ['minimization', 'Data minimization (redact PII before demo reports)'],
            ['erasure', 'Local browser data erasure control wired'],
            ['breachPlan', 'Incident escalation & vendor DPIA checklist ready']
          ].map(([key, label]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                checked={dpdpChecks[key]}
                onChange={(e) => setDpdpChecks((prev) => ({ ...prev, [key]: e.target.checked }))}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>
    </div>
  )
}