'use client'

import Link from 'next/link'
import { useLanguage } from '../i18n/LanguageContext'
import { Shield, Globe } from 'lucide-react'

export default function Header() {
  const { t, toggleLanguage, lang } = useLanguage()

  return (
    <header className="site-header" id="site-header">
      <div className="site-header-inner">
        <Link href="/" className="site-logo" id="site-logo">
          <span className="site-logo-icon">
            <Shield size={22} />
          </span>
          <span className="site-logo-text">{t.appName}</span>
        </Link>
        <button
          className="lang-toggle"
          id="lang-toggle"
          onClick={toggleLanguage}
          aria-label={`Switch language to ${lang === 'pl' ? 'English' : 'Polish'}`}
        >
          <Globe size={16} />
          <span>{t.langToggle}</span>
        </button>
      </div>
    </header>
  )
}
