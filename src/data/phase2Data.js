export const SAFETY_ALERTS = [
  {
    id: 'upi-refund',
    severity: 'High',
    title: 'UPI "Refund" QR Trap',
    summary: 'Scammers ask you to scan a QR code or enter your UPI PIN to receive money.',
    action: 'Never enter your UPI PIN to receive funds.'
  },
  {
    id: 'digital-arrest',
    severity: 'Critical',
    title: 'Fake "Digital Arrest" Video Calls',
    summary: 'Callers impersonate police, CBI, or customs demanding money to clear a parcel or case.',
    action: 'Hang up immediately and verify via official channels or 1930.'
  },
  {
    id: 'apk-kyc',
    severity: 'High',
    title: 'Malicious KYC / APK Files',
    summary: 'WhatsApp or SMS links push .apk installers claiming to update bank or electricity KYC.',
    action: 'Only install apps from official app stores.'
  }
]

export const LEARN_MODULES = [
  {
    id: 'phishing',
    title: 'Phishing & Lookalike Links',
    level: 'Beginner',
    minutes: 3,
    points: 20,
    keyRule: 'Check the exact domain before entering OTPs or passwords.'
  },
  {
    id: 'digital-arrest',
    title: 'Digital Arrest Scams',
    level: 'Essential',
    minutes: 4,
    points: 30,
    keyRule: 'Real law enforcement does not hold suspects on unpaid video calls for bail.'
  },
  {
    id: 'malicious-apps',
    title: 'Malicious Apps & Permissions',
    level: 'Intermediate',
    minutes: 4,
    points: 25,
    keyRule: 'Revoke Accessibility and SMS permissions from unknown tools.'
  }
]

export const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: 'Someone on WhatsApp sends a QR code to "refund" a failed UPI ticket. What should you do?',
    options: [
      'Scan and enter UPI PIN to claim the refund',
      'Decline and report—QR scans do not credit refunds',
      'Share your bank card CVV to speed it up'
    ],
    answer: 1,
    explanation: 'Scanning or entering a PIN authorizes an outgoing transfer, never a refund.'
  },
  {
    id: 'q2',
    question: 'A video caller claims to be cyber police and says you are under "digital arrest." Best move?',
    options: [
      'Transfer money to a "safe RBI account"',
      'Stay on camera until they approve',
      'Disconnect, document the number, and report on 1930 / cybercrime.gov.in'
    ],
    answer: 2,
    explanation: 'Digital arrest is a scam tactic; disconnect and report immediately.'
  },
  {
    id: 'q3',
    question: 'An SMS asks you to download bank_kyc_update.apk. What is safest?',
    options: [
      'Install it once to check',
      'Delete it and check inside the official bank app',
      'Forward it to friends to verify'
    ],
    answer: 1,
    explanation: 'Sideloaded APK files can steal OTPs, contacts, and banking sessions.'
  }
]

export const SIMULATOR_SCENARIOS = [
  {
    id: 'sim-parcel',
    sender: '+91-98XXX-XXXXX (Video Call)',
    prompt: 'Caller in uniform: "A parcel with illegal items has your Aadhaar. Pay 48,000 verification deposit or face arrest."',
    choices: [
      { label: 'Pay immediately to avoid arrest', safe: false, feedback: 'Trap! Real agencies never demand instant verification deposits.' },
      { label: 'Hang up & call 1930 / verify locally', safe: true, feedback: 'Correct! Disconnecting breaks coercion and lets you verify safely.' }
    ]
  },
  {
    id: 'sim-electricity',
    sender: 'SMS - POW-ALERT',
    prompt: '"Your power disconnects at 9 PM. Install quick-pay.apk to avoid cut-off."',
    choices: [
      { label: 'Download & install the APK', safe: false, feedback: 'Trap! Utilities do not distribute billing APKs via SMS.' },
      { label: 'Ignore link & check official bill portal', safe: true, feedback: 'Correct! Always use official portals or apps.' }
    ]
  }
]