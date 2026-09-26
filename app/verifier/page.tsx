'use client'

import Link from 'next/link'
import Header from '../components/Header'
import { useLanguage } from '../i18n/LanguageContext'
import { Construction, ArrowLeft } from 'lucide-react'

export default function VerifierPage() {
  const { t } = useLanguage()

  return (
    <>
      <Header />
      <main className="container verifier-page">
        <div className="coming-soon-card" id="coming-soon">
          <div className="coming-soon-icon">
            <Construction size={56} />
          </div>
          <h1 className="coming-soon-title">{t.verifierTitle}</h1>
          <p className="coming-soon-subtitle">{t.verifierSubtitle}</p>
          <div className="coming-soon-divider" />
          <p className="coming-soon-desc">{t.verifierDesc}</p>
          <Link href="/" className="coming-soon-back" id="back-home">
            <ArrowLeft size={16} />
            {t.backHome}
          </Link>
        </div>
      </main>
    </>
  )
}
