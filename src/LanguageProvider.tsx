import { useEffect, useState, type ReactNode } from 'react'
import { LanguageContext, languages, localize, translate, type Language } from './lib/language'

const key = 'manavgat-language'

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return languages.find(code => code === localStorage.getItem(key)) ?? 'TR'
    } catch {
      return 'TR'
    }
  })

  useEffect(() => {
    document.documentElement.lang = language.toLowerCase()
    document.title = `Manavgat ${translate(language, 'brand')}`
    try {
      localStorage.setItem(key, language)
    } catch {
      // Language changes still work for the current session.
    }
  }, [language])

  return <LanguageContext.Provider value={{
    language, setLanguage, t: message => translate(language, message),
    copy: (source, values) => localize(language, source, values),
  }}>
    {children}
  </LanguageContext.Provider>
}
