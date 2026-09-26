'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import { Lang, Translations, getTranslations } from './translations'

interface LanguageContextType {
  lang: Lang
  t: Translations
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageContextType | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('pl')

  const toggleLanguage = () => {
    setLang(prev => (prev === 'pl' ? 'en' : 'pl'))
  }

  const t = getTranslations(lang)

  return (
    <LanguageContext.Provider value={{ lang, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage(): LanguageContextType {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return ctx
}
