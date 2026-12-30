const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'cutt.ly', 'goo.gl']
const RISKY_TLDS = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.zip']
const BANK_WORDS = ['sbi', 'hdfc', 'icici', 'axis', 'rbi', 'npci', 'upi', 'kyc', 'aadhaar', 'pan']

export function analyzeLink(rawUrl) {
  const trimmed = (rawUrl || '').trim()
  if (!trimmed) {
    return { level: 'Info', score: 0, reasons: ['Enter a URL to inspect its structure.'] }
  }

  let normalized = trimmed
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`
  }

  const reasons = []
  let riskPoints = 0

  try {
    const parsed = new URL(normalized)
    const host = parsed.hostname.toLowerCase()

    if (parsed.protocol !== 'https:') {
      riskPoints += 25
      reasons.push('Uses plain HTTP instead of HTTPS.')
    }
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      riskPoints += 40
      reasons.push('Uses a raw IP address instead of a named domain.')
    }
    if (SHORTENERS.some((s) => host === s || host.endsWith(`.${s}`))) {
      riskPoints += 30
      reasons.push('Shortened link hides the final destination.')
    }
    if (RISKY_TLDS.some((tld) => host.endsWith(tld))) {
      riskPoints += 25
      reasons.push('Uses a domain suffix frequently abused in phishing.')
    }
    if (host.split('.').length >= 4) {
      riskPoints += 20
      reasons.push('Contains many subdomains (common in lookalike URLs).')
    }
    if (rawUrl.includes('@')) {
      riskPoints += 35
      reasons.push('Contains @ symbol, which can obscure the real host.')
    }
    if (BANK_WORDS.some((w) => host.includes(w)) && !host.endsWith('.gov.in')) {
      riskPoints += 20
      reasons.push('Mentions banking/ID terms outside an obvious .gov.in host.')
    }

    if (reasons.length === 0) {
      reasons.push('No obvious red flags detected by local rules (still verify domain spelling).')
    }

    const level = riskPoints >= 50 ? 'High Risk' : riskPoints >= 25 ? 'Caution' : 'Low Flag (Verify)'
    return { level, score: Math.min(100, riskPoints), reasons }
  } catch {
    return { level: 'Caution', score: 35, reasons: ['Could not parse as a valid URL.'] }
  }
}

export function analyzeMessage(text) {
  const value = (text || '').trim()
  if (!value) {
    return { level: 'Info', score: 0, reasons: ['Paste an SMS, WhatsApp, or email message to scan.'] }
  }

  const lower = value.toLowerCase()
  const reasons = []
  let riskPoints = 0

  const checks = [
    { pts: 35, re: /\b(otp|one time password|pin|cvv)\b/, msg: 'Asks for or mentions OTP, PIN, or CVV.' },
    { pts: 35, re: /\b(digital arrest|cbi|cyber police|customs|parcel|warrant)\b/, msg: 'Uses authority/arrest/parcel intimidation language.' },
    { pts: 25, re: /\b(urgent|immediately|within \d+ (hours?|mins?)|suspended|blocked|expire)\b/, msg: 'Creates artificial urgency or account-freeze panic.' },
    { pts: 25, re: /\b(kyc|refund|cashback|lottery|prize|reward)\b/, msg: 'Contains KYC, refund, or reward bait.' },
    { pts: 30, re: /\.apk\b|install.*app|remote\s*desk|anydesk|teamviewer/, msg: 'Pushes APK sideloading or remote-access tools.' },
    { pts: 20, re: /https?:\/\/|www\.|bit\.ly|tinyurl/, msg: 'Includes an external link.' }
  ]

  for (const c of checks) {
    if (c.re.test(lower)) {
      riskPoints += c.pts
      reasons.push(c.msg)
    }
  }

  if (reasons.length === 0) {
    reasons.push('No common scam phrases matched (context still matters).')
  }

  const level = riskPoints >= 55 ? 'High Risk' : riskPoints >= 25 ? 'Caution' : 'Low Flag (Verify)'
  return { level, score: Math.min(100, riskPoints), reasons }
}

export function analyzeAppSafety({ source, requestedPermissions, isSignedStore }) {
  let riskPoints = 0
  const reasons = []

  if (source === 'sideload_apk') {
    riskPoints += 45
    reasons.push('Sideloaded APK bypasses store malware screening.')
  } else if (source === 'browser_link') {
    riskPoints += 35
    reasons.push('Installed from a chat/browser link rather than an official store.')
  } else {
    reasons.push('Installed from an official app store.')
  }

  if (!isSignedStore) {
    riskPoints += 20
    reasons.push('Publisher/store verification not confirmed.')
  }

  if (requestedPermissions.includes('accessibility')) {
    riskPoints += 30
    reasons.push('Accessibility service can read screens and simulate taps.')
  }
  if (requestedPermissions.includes('sms_read')) {
    riskPoints += 25
    reasons.push('SMS/notification access increases OTP interception risk.')
  }
  if (requestedPermissions.includes('overlay')) {
    riskPoints += 15
    reasons.push('Draw-over-apps permission can enable clickjacking.')
  }

  if (reasons.length === 1 && source === 'official_store' && isSignedStore) {
    reasons.push('Minimal high-risk permissions selected (never treat as guaranteed safe).')
  }

  const level = riskPoints >= 60 ? 'High Risk' : riskPoints >= 30 ? 'Caution' : 'Lower Flag (Verify)'
  return { level, score: Math.min(100, riskPoints), reasons }
}