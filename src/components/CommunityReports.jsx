import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const REPORTS_KEY = 'cybershield_community_reports_v1'

const STARTER_REPORTS = [
  {
    id: 'rep-1',
    category: 'UPI Refund',
    summary: 'Caller asked to scan a QR code to receive a failed cab refund.',
    status: 'Verified',
    evidenceName: 'upi_qr_sample.png',
    createdAt: 'Local Demo'
  },
  {
    id: 'rep-2',
    category: 'Digital Arrest',
    summary: 'Video caller claimed parcel customs hold and asked for instant transfer.',
    status: 'Reviewing',
    evidenceName: 'none',
    createdAt: 'Local Demo'
  }
]

export default function CommunityReports() {
  const { supabase, isSupabaseConfigured, user } = useAuth()

  const [reports, setReports] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(REPORTS_KEY) || 'null')
      return Array.isArray(saved) && saved.length > 0 ? saved : STARTER_REPORTS
    } catch {
      return STARTER_REPORTS
    }
  })

  const [category, setCategory] = useState('UPI Refund')
  const [summary, setSummary] = useState('')
  const [file, setFile] = useState(null)
  const [statusMsg, setStatusMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(reports))
    } catch {}
  }, [reports])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cleanSummary = summary.trim()
    if (!cleanSummary) return

    setSubmitting(true)
    setStatusMsg('')

    let evidenceName = file ? file.name : 'none'
    let evidenceUrl = ''

    if (file && isSupabaseConfigured && supabase && user) {
      const safeName = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const { error: uploadError } = await supabase.storage
        .from('scam-evidence')
        .upload(safeName, file, { cacheControl: '3600', upsert: false })

      if (uploadError) {
        setStatusMsg(`Saved locally (Storage upload note: ${uploadError.message}).`)
      } else {
        const { data } = supabase.storage.from('scam-evidence').getPublicUrl(safeName)
        evidenceUrl = data?.publicUrl || ''
        evidenceName = safeName
        setStatusMsg('Uploaded evidence to Supabase Storage and added report.')
      }
    } else if (file) {
      setStatusMsg('Saved locally (Demo Mode - configure Supabase Storage bucket "scam-evidence" for cloud upload).')
    }

    const newReport = {
      id: `rep-${Date.now()}`,
      category,
      summary: cleanSummary,
      status: 'Pending',
      evidenceName,
      evidenceUrl,
      createdAt: new Date().toLocaleString()
    }

    setReports((prev) => [newReport, ...prev])
    setSummary('')
    setFile(null)
    setSubmitting(false)
  }

  const setReportStatus = (id, nextStatus) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
    )
  }

  const deleteReport = (id) => {
    setReports((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section className="cs-card">
        <span className="cs-badge">Phase 5 - Community &amp; Triage</span>
        <h2 style={{ margin: '8px 0 4px' }}>Community Scam Reports</h2>
        <p className="cs-muted" style={{ margin: '0 0 12px' }}>
          Submit scam examples for demo moderation. For real fraud in India, also report on{' '}
          <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">
            cybercrime.gov.in
          </a>{' '}
          or call <strong>1930</strong>.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="UPI Refund">UPI Refund</option>
              <option value="Digital Arrest">Digital Arrest</option>
              <option value="Malicious APK">Malicious APK</option>
              <option value="Phishing Link">Phishing Link</option>
            </select>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>

          <textarea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Describe the scam attempt (redact personal account numbers before demoing)..."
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

          <div>
            <button type="submit" className="cs-primary-btn" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Scam Report'}
            </button>
          </div>
        </form>

        {statusMsg && (
          <p className="cs-muted" style={{ margin: '10px 0 0', fontSize: 13 }}>
            {statusMsg}
          </p>
        )}
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>Admin Web Panel (Demo Moderation Queue)</h3>
        <div style={{ display: 'grid', gap: 10 }}>
          {reports.map((rep) => (
            <article key={rep.id} className="cs-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <span className="cs-badge">{rep.category}</span>
                <span style={{ fontSize: 12, fontWeight: 700 }}>Status: {rep.status}</span>
              </div>
              <p style={{ margin: '8px 0 6px', fontWeight: 600 }}>{rep.summary}</p>
              <p className="cs-muted" style={{ margin: '0 0 10px', fontSize: 12 }}>
                Evidence: {rep.evidenceName} • {rep.createdAt}
              </p>
              <div className="cs-tabs-row" style={{ marginBottom: 0 }}>
                <button type="button" className="cs-ghost-btn" onClick={() => setReportStatus(rep.id, 'Verified')}>
                  Mark Verified
                </button>
                <button type="button" className="cs-ghost-btn" onClick={() => setReportStatus(rep.id, 'Dismissed')}>
                  Dismiss
                </button>
                <button type="button" className="cs-ghost-btn" onClick={() => deleteReport(rep.id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}