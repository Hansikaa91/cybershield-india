import { useState } from 'react'

const QUICK_PROMPTS = [
  'What is digital arrest?',
  'UPI QR refund trap',
  'APK file safety',
  'Emergency numbers'
]

function replyFor(prompt) {
  const q = (prompt || '').toLowerCase()
  if (q.includes('arrest') || q.includes('police') || q.includes('cbi')) {
    return 'Real courts and police do not conduct bail or arrest proceedings on video calls. Hang up, avoid transferring funds, and contact 1930 or cybercrime.gov.in.'
  }
  if (q.includes('upi') || q.includes('qr') || q.includes('refund')) {
    return 'Scanning a QR code or entering your UPI PIN authorizes outgoing payments, not incoming refunds. Decline unknown collect requests.'
  }
  if (q.includes('apk') || q.includes('app') || q.includes('permission')) {
    return 'Avoid sideloaded .apk files from chats. Check app permissions and revoke Accessibility or SMS access for untrusted apps.'
  }
  if (q.includes('emergency') || q.includes('1930') || q.includes('112')) {
    return 'Use 1930 for urgent financial fraud reporting in India, 112 for general emergencies, and cybercrime.gov.in for online complaints.'
  }
  return 'Rule of thumb: verify via official apps or domains, never share OTPs/PINs, and open Checkers or Help / 1930 if pressured.'
}

export default function CyberAssistant() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Ask me about UPI traps, digital arrest calls, APK files, or reporting steps.'
    }
  ])

  const sendPrompt = (text) => {
    const clean = (text || '').trim()
    if (!clean) return
    const reply = replyFor(clean)
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: clean },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply }
    ])
    setInput('')
  }

  return (
    <section className="cs-card">
      <span className="cs-badge">Phase 5 - Guided Assistant</span>
      <h3 style={{ margin: '8px 0 4px' }}>CyberShield Helper</h3>
      <p className="cs-muted" style={{ margin: '0 0 10px' }}>
        Offline-safe rule responses (no external API keys exposed in client code).
      </p>

      <div className="cs-tabs-row" style={{ marginBottom: 12 }}>
        {QUICK_PROMPTS.map((qp) => (
          <button key={qp} type="button" className="cs-ghost-btn" onClick={() => sendPrompt(qp)}>
            {qp}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 8, maxHeight: 260, overflowY: 'auto', marginBottom: 12 }}>
        {messages.map((m) => (
          <div
            key={m.id}
            className="cs-card"
            style={{
              background: m.role === 'user' ? 'var(--pill-bg)' : 'var(--card-solid)'
            }}
          >
            <strong style={{ fontSize: 12 }}>{m.role === 'user' ? 'You' : 'CyberShield'}: </strong>
            <span>{m.text}</span>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          sendPrompt(input)
        }}
        style={{ display: 'flex', gap: 8 }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a scam question..."
          style={{ flex: 1 }}
        />
        <button type="submit" className="cs-primary-btn">
          Ask
        </button>
      </form>
    </section>
  )
}