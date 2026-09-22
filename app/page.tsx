'use client'

import { useState, useRef } from 'react'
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
} from 'lucide-react'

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
const RISK_MAP: Record<string, { cls: RiskClass; label: string }> = {
    NISKIE: { cls: 'low', label: 'NISKIE RYZYKO' },
    SREDNIE: { cls: 'medium', label: 'ŚREDNIE RYZYKO' },
    WYSOKIE: { cls: 'high', label: 'WYSOKIE RYZYKO' },
}
const RISK_ICON: Record<RiskClass, React.ReactNode> = {
    low: <CheckCircle2 size={16} />,
    medium: <AlertTriangle size={16} />,
    high: <ShieldAlert size={16} />,
}

const EXAMPLE_TEXT = `Oferuję do wynajęcia piękne 2-pokojowe mieszkanie w centrum Warszawy. Cena: 900 zł/miesiąc, wszystkie rachunki wliczone. Umeblowane, nowe AGD. Ja aktualnie jestem za granicą (praca), więc kluczyki wyślę po wpłacie kaucji 2000 zł na konto. Zainteresowanych proszę o szybki kontakt — mam wielu chętnych i oferta skończy się jutro.`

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
export default function Home() {
    const [text, setText] = useState('')
    const [images, setImages] = useState<File[]>([])
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<AnalysisResult | null>(null)
    const [error, setError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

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
            if (!res.ok) throw new Error((data as unknown as { error: string }).error || `Błąd serwera (${res.status})`)
            setResult(data)
        } catch (e: unknown) {
            if (e instanceof DOMException && e.name === 'AbortError') {
                setError('Przekroczono limit czasu (60 s). Spróbuj ponownie.')
            } else {
                setError(e instanceof Error ? e.message : 'Nieznany błąd')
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
        <main className="container">
            {/* Header */}
            <header className="header">
                <div className="header-badge">🔍 Moduł 1 — Prototype</div>
                <h1>Asystent Najemcy<br />Detektor Scamu</h1>
                <p>Wklej treść ogłoszenia — AI przeanalizuje je pod kątem sygnałów oszustwa</p>
            </header>

            {/* Form card */}
            <div className="card">
                <label className="form-label" htmlFor="listing-text">
                    Treść ogłoszenia <span>(wklej pełen tekst z portalu lub wiadomości)</span>
                </label>
                <textarea
                    id="listing-text"
                    className="textarea"
                    placeholder="Np. Oferuje 2-pokojowe mieszkanie w centrum, cena 900 zl all-inclusive, jestem za granica, wysle klucze po wplacie kaucji..."
                    value={text}
                    onChange={e => setText(e.target.value)}
                    onKeyDown={e => {
                        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleAnalyze()
                    }}
                />
                <div className="char-count">{text.length} znaków</div>

                {/* Image upload */}
                <div className="image-upload-area" onClick={() => fileInputRef.current?.click()}>
                    <ImageIcon size={18} />
                    <span>Dodaj zdjęcia z ogłoszenia (opcjonalnie, maks. 5)</span>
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
                                <img src={URL.createObjectURL(img)} alt={`zdjęcie ${i + 1}`} />
                                <button
                                    className="image-remove"
                                    onClick={e => { e.stopPropagation(); removeImage(i) }}
                                    aria-label="Usuń zdjęcie"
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
                            Analizuję…
                        </>
                    ) : (
                        <>
                            <Search size={18} />
                            Analizuj ogłoszenie
                        </>
                    )}
                </button>

                {!text && (
                    <button
                        id="example-btn"
                        className="btn btn--ghost"
                        onClick={handleExample}
                    >
                        Wczytaj przykładowe ogłoszenie
                    </button>
                )}
            </div>

            {/* Network / fetch error */}
            {error && (
                <div className="alert alert--error" id="error-box">
                    <AlertTriangle size={18} />
                    <div><strong>Błąd:</strong> {error}</div>
                </div>
            )}

            {/* Guardrail: invalid content */}
            {result && !result.is_valid && (
                <div className="alert alert--warn" id="invalid-box">
                    <AlertTriangle size={18} />
                    <div>
                        <strong>Nieprawidłowe ogłoszenie</strong>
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
                            <SectionTitle icon={<Info size={14} />}>Podsumowanie ogłoszenia</SectionTitle>
                            <div className="summary-grid">
                                <div className="summary-item">
                                    <span className="summary-icon"><Tag size={14} /></span>
                                    <span className="summary-key">Cena</span>
                                    <span className="summary-val">{result.summary.price}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-icon"><Ruler size={14} /></span>
                                    <span className="summary-key">Metraż</span>
                                    <span className="summary-val">{result.summary.area}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-icon"><MapPin size={14} /></span>
                                    <span className="summary-key">Lokalizacja</span>
                                    <span className="summary-val">{result.summary.location}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-icon"><Phone size={14} /></span>
                                    <span className="summary-key">Kontakt</span>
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
                                Pewność oceny: <strong>{result.confidence_percent}%</strong>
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
                            <SectionTitle icon={<Banknote size={14} />}>Rzeczywiste koszty miesięczne</SectionTitle>
                            <div className="cost-grid">
                                <div className="cost-row">
                                    <span className="cost-label">Czynsz najmu</span>
                                    <span className="cost-value">{result.real_cost.base_rent}</span>
                                </div>
                                <div className="cost-row">
                                    <span className="cost-label">Opłaty admin. / eksploatacyjne</span>
                                    <span className="cost-value">{result.real_cost.admin_fees}</span>
                                </div>
                                <div className="divider" />
                                <div className="cost-row cost-row--total">
                                    <span className="cost-label">Szacowany koszt całkowity</span>
                                    <span className="cost-value cost-total">{result.real_cost.estimated_total}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── 4. Signals ─────────────────────────────────────── */}
                    {result.signals && (
                        <div className="card">
                            <SectionTitle icon={<ShieldAlert size={14} />}>
                                Wykryte sygnały ({result.signals.length})
                            </SectionTitle>
                            {result.signals.length === 0 ? (
                                <p className="no-signals">
                                    <CheckCircle2 size={15} style={{ display: 'inline', marginRight: '0.4rem', color: 'var(--risk-low)' }} />
                                    Nie wykryto żadnych podejrzanych sygnałów.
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
                            <SectionTitle icon={<Globe size={14} />}>Expat Friendly</SectionTitle>
                            <div className="expat-row">
                                <span
                                    id="expat-badge"
                                    className={`expat-badge ${result.expat_friendly.is_friendly ? 'expat-yes' : 'expat-no'}`}
                                >
                                    {result.expat_friendly.is_friendly
                                        ? <><CheckCircle2 size={14} /> TAK</>
                                        : <><XCircle size={14} /> NIE</>}
                                </span>
                                <p className="expat-reason">{result.expat_friendly.reason}</p>
                            </div>
                        </div>
                    )}

                    {/* ── 6. Checklist ───────────────────────────────────── */}
                    {result.checklist_questions && result.checklist_questions.length > 0 && (
                        <div className="card">
                            <SectionTitle icon={<ClipboardList size={14} />}>Pytania do wynajmującego</SectionTitle>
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
                            <SectionTitle icon={<ListChecks size={14} />}>Czego brakuje w ogłoszeniu</SectionTitle>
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
                            <SectionTitle icon={<ImageIcon size={14} />}>Analiza zdjęć</SectionTitle>
                            <p className="image-analysis-text">{result.image_analysis}</p>

                            {result.missing_on_photos && result.missing_on_photos.length > 0 && (
                                <>
                                    <div className="divider" style={{ marginTop: '1rem' }} />
                                    <div className="missing-on-photos">
                                        <p className="missing-photos-title">
                                            <AlertTriangle size={14} />
                                            Czego brakuje na zdjęciach w stosunku do opisu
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
                </div>
            )}

            <footer className="footer">
                Asystent Najemcy — prototyp na potrzeby pracy inżynierskiej · Powered by Gemini AI
            </footer>
        </main>
    )
}
