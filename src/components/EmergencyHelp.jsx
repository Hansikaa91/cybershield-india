import { useEffect, useState } from 'react'

const CONTACTS_KEY = 'cybershield_trusted_contacts_v1'

export default function EmergencyHelp() {
  const [coords, setCoords] = useState(null)
  const [geoStatus, setGeoStatus] = useState('GPS is off until you request it.')

  const [contacts, setContacts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CONTACTS_KEY) || '[]')
      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }
  })

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts))
    } catch {}
  }, [contacts])

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported in this browser.')
      return
    }
    setGeoStatus('Requesting location permission...')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5))
        }
        setCoords(next)
        setGeoStatus(`Location ready: ${next.lat}, ${next.lng}`)
      },
      () => {
        setGeoStatus('Permission denied or unavailable. Use the OpenStreetMap fallback link below.')
      },
      { enableHighAccuracy: false, timeout: 10000 }
    )
  }

  const addContact = (e) => {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanPhone = phone.trim()
    if (!cleanName || !cleanPhone) return
    setContacts((prev) => [...prev, { id: Date.now(), name: cleanName, phone: cleanPhone }])
    setName('')
    setPhone('')
  }

  const removeContact = (id) => {
    setContacts((prev) => prev.filter((c) => c.id !== id))
  }

  const mapUrl = coords
    ? `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=15/${coords.lat}/${coords.lng}`
    : 'https://www.openstreetmap.org/search?query=police%20station%20Bengaluru'

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section className="cs-card">
        <span className="cs-badge">Phase 4 - Rapid Response</span>
        <h2 style={{ margin: '8px 0 4px' }}>Emergency &amp; Digital Arrest Help</h2>
        <p className="cs-muted" style={{ margin: '0 0 14px' }}>
          If someone claims you are under &quot;digital arrest,&quot; hang up immediately. Real courts and police do not hold bail hearings on video calls.
        </p>

        <div className="cs-tabs-row" style={{ marginBottom: 14 }}>
          <a className="cs-primary-btn" href="tel:1930" style={{ textDecoration: 'none' }}>
            Call 1930 (Cyber Fraud)
          </a>
          <a className="cs-ghost-btn" href="tel:112" style={{ textDecoration: 'none' }}>
            Call 112 (Emergency)
          </a>
          <a
            className="cs-ghost-btn"
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: 'none' }}
          >
            cybercrime.gov.in
          </a>
        </div>

        <ol style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>
          <li className="cs-muted">Disconnect the call or video chat and do not transfer any funds.</li>
          <li className="cs-muted">Save screenshots, caller numbers, UPI reference IDs, and bank statements.</li>
          <li className="cs-muted">File a complaint on cybercrime.gov.in or call 1930 as fast as possible.</li>
        </ol>
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>Nearby Help Map (On-Demand GPS)</h3>
        <p className="cs-muted" style={{ margin: '0 0 10px' }}>{geoStatus}</p>
        <div className="cs-tabs-row" style={{ marginBottom: 12 }}>
          <button type="button" className="cs-primary-btn" onClick={requestLocation}>
            Use My GPS Once
          </button>
          <a
            className="cs-ghost-btn"
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: 'none' }}
          >
            Open OpenStreetMap
          </a>
        </div>
        {coords && (
          <iframe
            title="Nearby Help OpenStreetMap"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.03}%2C${coords.lat - 0.02}%2C${coords.lng + 0.03}%2C${coords.lat + 0.02}&layer=mapnik&marker=${coords.lat}%2C${coords.lng}`}
            style={{ width: '100%', height: 240, border: '1px solid var(--border)', borderRadius: 10 }}
          />
        )}
      </section>

      <section className="cs-card">
        <h3 style={{ marginTop: 0 }}>Trusted Contacts (Local Device Storage)</h3>
        <form onSubmit={addContact} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contact name (e.g., Parent / Mentor)"
            style={{ flex: '1 1 180px' }}
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            style={{ flex: '1 1 160px' }}
          />
          <button type="submit" className="cs-primary-btn">
            Save Contact
          </button>
        </form>

        {contacts.length === 0 ? (
          <p className="cs-muted" style={{ margin: 0 }}>No trusted contacts saved yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {contacts.map((c) => (
              <div
                key={c.id}
                className="cs-card"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
              >
                <div>
                  <strong>{c.name}</strong> <span className="cs-muted">- {c.phone}</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <a className="cs-ghost-btn" href={`tel:${c.phone}`} style={{ textDecoration: 'none' }}>
                    Call
                  </a>
                  <button type="button" className="cs-ghost-btn" onClick={() => removeContact(c.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}