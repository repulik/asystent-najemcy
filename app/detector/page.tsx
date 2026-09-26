'use client'

import { useState, useRef, lazy, Suspense } from 'react'
import Header from '../components/Header'
import { useLanguage } from '../i18n/LanguageContext'
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Globe,
  Banknote,
  ListChecks,
  ClipboardList,
  Info,
  ImageIcon,
  X,
  Loader2,
  Search,
  MapPin,
  Phone,
  Ruler,
  Tag,
  Map,
} from 'lucide-react'

// Lazy-load the map to avoid SSR issues with Leaflet
const LocationMap = lazy(() => import('../components/LocationMap'))

// ── Types ────────────────────────────────────────────────────────────────────
interface Signal {
  signal: string
  explanation: string
}
interface Summary {
  price: string
  area: string
  location: string
  contact: string
  city: string
  district: string
}
interface RealCost {
  base_rent: string
  admin_fees: string
  estimated_total: string
}
interface ExpatFriendly {
  is_friendly: boolean
  reason: string
}
interface AnalysisResult {
  is_valid: boolean
  error_message?: string
  summary?: Summary
  risk_level?: 'NISKIE' | 'SREDNIE' | 'WYSOKIE'
  confidence_percent?: number
  signals?: Signal[]
  checklist_questions?: string[]
  real_cost?: RealCost
  expat_friendly?: ExpatFriendly
  missing_info?: string[]
  image_analysis?: string
  missing_on_photos?: string[]
}

type RiskClass = 'low' | 'medium' | 'high'

const EXAMPLE_TEXT = `Oferuję do wynajęcia piękne 2-pokojowe mieszkanie w centrum Warszawy, dzielnica Śródmieście. Cena: 900 zł/miesiąc, wszystkie rachunki wliczone. Umeblowane, nowe AGD. Ja aktualnie jestem za granicą (praca), więc kluczyki wyślę po wpłacie kaucji 2000 zł na konto. Zainteresowanych proszę o szybki kontakt — mam wielu chętnych i oferta skończy się jutro.`

// ── Helpers ───────────────────────────────────────────────────────────────────
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// ── Sub-components ────────────────────────────────────────────────────────────
function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="section-title">
      <span className="section-title-icon">{icon}</span>
      {children}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function DetectorPage() {
  const { t } = useLanguage()
  const [text, setText] = useState('')
  const [images, setImages] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const RISK_MAP: Record<string, { cls: RiskClass; label: string }> = {
    NISKIE: { cls: 'low', label: t.riskLow },
    SREDNIE: { cls: 'medium', label: t.riskMedium },
    WYSOKIE: { cls: 'high', label: t.riskHigh },
  }
  const RISK_ICON: Record<RiskClass, React.ReactNode> = {
    low: <CheckCircle2 size={16} />,
    medium: <AlertTriangle size={16} />,
    high: <ShieldAlert size={16} />,
  }

  async function handleAnalyze() {
    if (!text.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 60_000)

    try {
      const imagePayload = await Promise.all(
        images.map(async (f) => ({
          data: await fileToBase64(f),
          mimeType: f.type,
        }))
      )

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, images: imagePayload }),
        signal: controller.signal,
      })
      const data: AnalysisResult = await res.json()
      if (!res.ok) throw new Error((data as unknown as { error: string }).error || `Server error (${res.status})`)
      setResult(data)
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        setError(t.timeoutError)
      } else {
        setError(e instanceof Error ? e.message : t.unknownError)
      }
    } finally {
      clearTimeout(timeout)
      setLoading(false)
    }
  }

  function handleExample() {
    setText(EXAMPLE_TEXT)
    setResult(null)
    setError(null)
  }

  function handleFiles(files: FileList | null) {
    if (!files) return
    const allowed = Array.from(files).filter(f => f.type.startsWith('image/'))
    setImages(prev => [...prev, ...allowed].slice(0, 5))
  }

  function removeImage(idx: number) {
    setImages(prev => prev.filter((_, i) => i !== idx))
  }

  const riskInfo = result?.risk_level ? (RISK_MAP[result.risk_level] ?? RISK_MAP.SREDNIE) : null

  return (
    <>
      <Header />
      <main className="container">
        {/* Header */}
        <header className="header">
          <div className="header-badge">{t.detectorBadge}</div>
          <h1>{t.detectorTitle}</h1>
          <p>{t.detectorSubtitle}</p>
        </header>

        {/* Form card */}
        <div className="card">
          <label className="form-label" htmlFor="listing-text">
            {t.formLabel} <span>{t.formLabelHint}</span>
          </label>
          <textarea
            id="listing-text"
            className="textarea"
            placeholder={t.textareaPlaceholder}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleAnalyze()
            }}
          />
          <div className="char-count">{text.length} {t.charCount}</div>

          {/* Image upload */}
          <div className="image-upload-area" onClick={() => fileInputRef.current?.click()}>
            <ImageIcon size={18} />
            <span>{t.imageUploadLabel}</span>
            <input
              ref={fileInputRef}
              id="image-input"
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={e => handleFiles(e.target.files)}
            />
          </div>

          {images.length > 0 && (
            <div className="image-preview-row">
              {images.map((img, i) => (
                <div key={i} className="image-thumb" id={`thumb-${i}`}>
                  <img src={URL.createObjectURL(img)} alt={`photo ${i + 1}`} />
                  <button
                    className="image-remove"
                    onClick={e => { e.stopPropagation(); removeImage(i) }}
                    aria-label="Remove photo"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            id="analyze-btn"
            className="btn"
            onClick={handleAnalyze}
            disabled={loading || text.trim().length < 10}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="spin-icon" />
                {t.analyzingBtn}
              </>
            ) : (
              <>
                <Search size={18} />
                {t.analyzeBtn}
              </>
            )}
          </button>

          {!text && (
            <button
              id="example-btn"
              className="btn btn--ghost"
              onClick={handleExample}
            >
              {t.loadExampleBtn}
            </button>
          )}
        </div>

        {/* Network / fetch error */}
        {error && (
          <div className="alert alert--error" id="error-box">
            <AlertTriangle size={18} />
            <div><strong>{t.errorPrefix}</strong> {error}</div>
          </div>
        )}

        {/* Guardrail: invalid content */}
        {result && !result.is_valid && (
          <div className="alert alert--warn" id="invalid-box">
            <AlertTriangle size={18} />
            <div>
              <strong>{t.invalidTitle}</strong>
              <p style={{ marginTop: '0.25rem', fontSize: '0.88rem' }}>
                {result.error_message}
              </p>
            </div>
          </div>
        )}

        {/* Full results — only when is_valid: true */}
        {result && result.is_valid && riskInfo && (
          <div className="results" id="results">

            {/* ── 1. Summary ─────────────────────────────────────── */}
            {result.summary && (
              <div className="card">
                <SectionTitle icon={<Info size={14} />}>{t.summaryTitle}</SectionTitle>
                <div className="summary-grid">
                  <div className="summary-item">
                    <span className="summary-icon"><Tag size={14} /></span>
                    <span className="summary-key">{t.summaryPrice}</span>
                    <span className="summary-val">{result.summary.price}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-icon"><Ruler size={14} /></span>
                    <span className="summary-key">{t.summaryArea}</span>
                    <span className="summary-val">{result.summary.area}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-icon"><MapPin size={14} /></span>
                    <span className="summary-key">{t.summaryLocation}</span>
                    <span className="summary-val">{result.summary.location}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-icon"><Phone size={14} /></span>
                    <span className="summary-key">{t.summaryContact}</span>
                    <span className="summary-val">{result.summary.contact}</span>
                  </div>
                </div>
              </div>
            )}

            {/* ── 2. Risk badge ──────────────────────────────────── */}
            <div className="card">
              <div className="risk-header">
                <span className={`risk-badge ${riskInfo.cls}`} id="risk-badge">
                  {RISK_ICON[riskInfo.cls]}
                  {riskInfo.label}
                </span>
                <span className="confidence">
                  {t.confidenceLabel} <strong>{result.confidence_percent}%</strong>
                </span>
              </div>
              <div className="conf-bar-wrap">
                <div
                  className={`conf-bar-fill ${riskInfo.cls}`}
                  style={{ width: `${result.confidence_percent}%` }}
                />
              </div>
            </div>

            {/* ── 3. Real cost ────────────────────────────────────── */}
            {result.real_cost && (
              <div className="card">
                <SectionTitle icon={<Banknote size={14} />}>{t.realCostTitle}</SectionTitle>
                <div className="cost-grid">
                  <div className="cost-row">
                    <span className="cost-label">{t.costRent}</span>
                    <span className="cost-value">{result.real_cost.base_rent}</span>
                  </div>
                  <div className="cost-row">
                    <span className="cost-label">{t.costAdmin}</span>
                    <span className="cost-value">{result.real_cost.admin_fees}</span>
                  </div>
                  <div className="divider" />
                  <div className="cost-row cost-row--total">
                    <span className="cost-label">{t.costTotal}</span>
                    <span className="cost-value cost-total">{result.real_cost.estimated_total}</span>
                  </div>
                </div>
              </div>
            )}

            {/* ── 4. Signals ─────────────────────────────────────── */}
            {result.signals && (
              <div className="card">
                <SectionTitle icon={<ShieldAlert size={14} />}>
                  {t.signalsTitle} ({result.signals.length})
                </SectionTitle>
                {result.signals.length === 0 ? (
                  <p className="no-signals">
                    <CheckCircle2 size={15} style={{ display: 'inline', marginRight: '0.4rem', color: 'var(--risk-low)' }} />
                    {t.noSignals}
                  </p>
                ) : (
                  <div className="signals-list">
                    {result.signals.map((s, i) => (
                      <div key={i} className="signal-item" id={`signal-${i}`}>
                        <XCircle size={16} className="signal-x" />
                        <div>
                          <p className="signal-name">{s.signal}</p>
                          <p className="signal-explanation">{s.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── 5. Expat friendly ──────────────────────────────── */}
            {result.expat_friendly && (
              <div className="card">
                <SectionTitle icon={<Globe size={14} />}>{t.expatTitle}</SectionTitle>
                <div className="expat-row">
                  <span
                    id="expat-badge"
                    className={`expat-badge ${result.expat_friendly.is_friendly ? 'expat-yes' : 'expat-no'}`}
                  >
                    {result.expat_friendly.is_friendly
                      ? <><CheckCircle2 size={14} /> {t.expatYes}</>
                      : <><XCircle size={14} /> {t.expatNo}</>}
                  </span>
                  <p className="expat-reason">{result.expat_friendly.reason}</p>
                </div>
              </div>
            )}

            {/* ── 6. Checklist ───────────────────────────────────── */}
            {result.checklist_questions && result.checklist_questions.length > 0 && (
              <div className="card">
                <SectionTitle icon={<ClipboardList size={14} />}>{t.checklistTitle}</SectionTitle>
                <div className="checklist">
                  {result.checklist_questions.map((q, i) => (
                    <div key={i} className="checklist-item" id={`question-${i}`}>
                      <span className="checklist-num">{i + 1}</span>
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── 7. Missing info ────────────────────────────────── */}
            {result.missing_info && result.missing_info.length > 0 && (
              <div className="card card--warning">
                <SectionTitle icon={<ListChecks size={14} />}>{t.missingInfoTitle}</SectionTitle>
                <div className="missing-list">
                  {result.missing_info.map((item, i) => (
                    <div key={i} className="missing-item" id={`missing-${i}`}>
                      <span className="missing-icon"><X size={10} /></span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── 8. Image analysis ──────────────────────────────── */}
            {result.image_analysis && result.image_analysis !== 'Brak zdjęć do analizy' && (
              <div className="card">
                <SectionTitle icon={<ImageIcon size={14} />}>{t.imageAnalysisTitle}</SectionTitle>
                <p className="image-analysis-text">{result.image_analysis}</p>

                {result.missing_on_photos && result.missing_on_photos.length > 0 && (
                  <>
                    <div className="divider" style={{ marginTop: '1rem' }} />
                    <div className="missing-on-photos">
                      <p className="missing-photos-title">
                        <AlertTriangle size={14} />
                        {t.missingPhotosTitle}
                      </p>
                      <div className="missing-list">
                        {result.missing_on_photos.map((item, i) => (
                          <div key={i} className="missing-item missing-item--photo" id={`photo-missing-${i}`}>
                            <span className="missing-icon missing-icon--orange"><X size={10} /></span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ── 9. Map ──────────────────────────────────────────── */}
            {result.summary && (result.summary.city || result.summary.location) && (
              <div className="card">
                <SectionTitle icon={<Map size={14} />}>{t.mapTitle}</SectionTitle>
                <Suspense fallback={
                  <div className="map-placeholder">
                    <div className="map-placeholder-spinner" />
                    <span>{t.mapLoading}</span>
                  </div>
                }>
                  <LocationMap
                    city={result.summary.city || result.summary.location}
                    district={result.summary.district || ''}
                  />
                </Suspense>
              </div>
            )}
          </div>
        )}

        <footer className="footer">
          {t.footerText}
        </footer>
      </main>
    </>
  )
}
