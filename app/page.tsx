'use client'

import Link from 'next/link'
import { useLanguage } from './i18n/LanguageContext'
import Header from './components/Header'
import {
  ShieldCheck,
  FileSearch,
  BarChart3,
  AlertTriangle,
  Clock,
  ArrowRight,
} from 'lucide-react'

export default function LandingPage() {
  const { t } = useLanguage()

  return (
    <>
      <Header />
      <main className="landing">
        {/* Hero */}
        <section className="hero" id="hero">
          <div className="hero-glow" />
          <h1 className="hero-title">{t.heroTitle}</h1>
          <p className="hero-subtitle">{t.heroSubtitle}</p>
        </section>

        {/* Module Cards */}
        <section className="modules" id="modules">
          <Link href="/detector" className="module-card module-card--active" id="module-1">
            <div className="module-card-header">
              <span className="module-icon module-icon--blue">
                <ShieldCheck size={28} />
              </span>
              <span className="module-badge module-badge--active">{t.module1Badge}</span>
            </div>
            <h2 className="module-title">{t.module1Title}</h2>
            <p className="module-desc">{t.module1Desc}</p>
            <span className="module-cta">
              <ArrowRight size={18} />
            </span>
          </Link>

          <Link href="/verifier" className="module-card module-card--active" id="module-2">
            <div className="module-card-header">
              <span className="module-icon module-icon--teal">
                <FileSearch size={28} />
              </span>
              <span className="module-badge module-badge--active">{t.module2Badge}</span>
            </div>
            <h2 className="module-title">{t.module2Title}</h2>
            <p className="module-desc">{t.module2Desc}</p>
            <span className="module-cta">
              <ArrowRight size={18} />
            </span>
          </Link>
        </section>

        {/* Stats */}
        <section className="stats-section" id="stats">
          <h2 className="stats-heading">{t.statsTitle}</h2>
          <div className="stats-grid">
            <div className="stat-card" id="stat-1">
              <span className="stat-icon stat-icon--blue">
                <BarChart3 size={28} />
              </span>
              <span className="stat-value">{t.stat1Value}</span>
              <span className="stat-label">{t.stat1Label}</span>
            </div>
            <div className="stat-card" id="stat-2">
              <span className="stat-icon stat-icon--red">
                <AlertTriangle size={28} />
              </span>
              <span className="stat-value">{t.stat2Value}</span>
              <span className="stat-label">{t.stat2Label}</span>
            </div>
            <div className="stat-card" id="stat-3">
              <span className="stat-icon stat-icon--green">
                <Clock size={28} />
              </span>
              <span className="stat-value">{t.stat3Value}</span>
              <span className="stat-label">{t.stat3Label}</span>
            </div>
          </div>
        </section>

        <footer className="footer" id="footer">
          {t.footerText}
        </footer>
      </main>
    </>
  )
}
