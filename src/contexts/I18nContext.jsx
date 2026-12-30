import { createContext, useContext, useEffect, useState } from 'react'

const I18nContext = createContext(null)
const STORAGE_KEY = 'cybershield_lang'

const TRANSLATIONS = {
  en: {
    appName: 'CyberShield',
    tagline: 'Stay safe from digital scams',
    home: 'Home',
    learn: 'Learn',
    quiz: 'Quiz',
    profile: 'Profile',
    login: 'Log in',
    signup: 'Sign up',
    guestMode: 'Continue as guest',
    forgotPassword: 'Forgot password',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
    language: 'Language',
    offlineBanner: 'You are offline. Cached guides and checks remain available.'
  },
  hi: {
    appName: 'साइबरशील्ड',
    tagline: 'डिजिटल ठगी से सुरक्षित रहें',
    home: 'होम',
    learn: 'सीखें',
    quiz: 'क्विज़',
    profile: 'प्रोफ़ाइल',
    login: 'लॉग इन',
    signup: 'साइन अप',
    guestMode: 'अतिथि के रूप में जारी रखें',
    forgotPassword: 'पासवर्ड भूल गए',
    darkMode: 'डार्क मोड',
    lightMode: 'लाइट मोड',
    language: 'भाषा',
    offlineBanner: 'आप ऑफ़लाइन हैं। सहेजे गए गाइड और जांच उपलब्ध हैं।'
  },
  kn: {
    appName: 'ಸೈಬರ್‌ಶೀಲ್ಡ್',
    tagline: 'ಡಿಜಿಟಲ್ ವಂಚನೆಗಳಿಂದ ಸುರಕ್ಷಿತವಾಗಿರಿ',
    home: 'ಮುಖಪುಟ',
    learn: 'ಕಲಿಯಿರಿ',
    quiz: 'ರಸಪ್ರಶ್ನೆ',
    profile: 'ಪ್ರೊಫೈಲ್',
    login: 'ಲಾಗಿನ್',
    signup: 'ಸೈನ್ ಅಪ್',
    guestMode: 'ಅತಿಥಿಯಾಗಿ ಮುಂದುವರಿಯಿರಿ',
    forgotPassword: 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೀರಾ',
    darkMode: 'ಡಾರ್ಕ್ ಮೋಡ್',
    lightMode: 'ಲೈಟ್ ಮೋಡ್',
    language: 'ಭಾಷೆ',
    offlineBanner: 'ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ಉಳಿಸಿದ ಮಾರ್ಗದರ್ಶಿಗಳು ಲಭ್ಯವಿವೆ.'
  }
}

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' }
]

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved === 'en' || saved === 'hi' || saved === 'kn') return saved
    } catch {}
    return 'en'
  })

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {}
  }, [lang])

  const t = (key) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key

  return (
    <I18nContext.Provider value={{ lang, setLang, t, languages: SUPPORTED_LANGUAGES }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}