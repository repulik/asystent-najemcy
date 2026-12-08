'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, FileSearch, FileText, LockKeyhole, Upload } from 'lucide-react'
import styles from './verifier.module.css'
import Header from '../components/Header'
import { useLanguage } from '../i18n/LanguageContext'
import { MAX_LEASE_PAGES, MAX_LEASE_TEXT, reviewLease, type AiFinding, type LeasePage, type Quote } from './review'
import { sources, type SourceId } from './sources'

function Evidence({ evidence, en }: { evidence: Quote[]; en: boolean }) {
  return <ul className={styles.evidence}>{evidence.map(({ page, quote }, index) => (
    <li key={index}><span className={styles.caption}>{en ? 'Contract · page' : 'Umowa · strona'} {page}</span>
      <blockquote>{quote}</blockquote></li>
  ))}</ul>
}

function Law({ ids }: { ids: SourceId[] }) {
  return <ul className={styles.evidence}>{ids.map(id => {
    const source = sources[id]
    return <li key={id}><a href={source.url} target="_blank" rel="noreferrer">
      {source.title} <ArrowUpRight size={15} aria-hidden="true" />
    </a>
      {'excerpt' in source && <blockquote>{source.excerpt}</blockquote>}
      <p>{source.note}</p>
    </li>
  })}</ul>
}

const examples = {
  broad: '/examples/umowa-szeroki-remont.pdf',
  limited: '/examples/umowa-ograniczone-naprawy.pdf',
} as const
const priorityLabels = {
  high: ['Duże ryzyko praktyczne', 'High practical risk'],
  review: ['Do wyjaśnienia', 'Needs clarification'],
  clear: ['Jasno określony zapis', 'Clearly stated term'],
}
const aiErrors: Record<string, [string, string]> = {
  quota: ['Gemini osiągnął limit zapytań. Wstępny raport jest dostępny poniżej.', 'Gemini reached its request limit. The preliminary report is available below.'],
  unavailable: ['Nie udało się połączyć z Gemini. Wstępny raport jest dostępny poniżej.', 'Gemini was unavailable. The preliminary report is available below.'],
  ungrounded: ['Nie udało się potwierdzić cytatów lub źródeł z odpowiedzi AI.', 'The AI response contained quotations or sources that could not be verified.'],
}

export default function VerifierPage() {
  const { t, lang } = useLanguage()
  const en = lang === 'en'
  const [pages, setPages] = useState<LeasePage[]>([])
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [aiBusy, setAiBusy] = useState(false)
  const [findings, setFindings] = useState<AiFinding[]>([])
  const [aiError, setAiError] = useState('')
  const [documentName, setDocumentName] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const report = reviewLease(pages)
  const readablePages = pages.filter(page => page.text)
  const totalText = pages.reduce((total, page) => total + page.text.length, 0)
  const missingPages = pages.filter(page => !page.text).map(page => page.page)
  const warnings = report.flatMap(group => group.warnings)

  async function review(input: File | keyof typeof examples) {
    setPages([])
    setFindings([])
    setAiError('')
    setStatus('')
    setDocumentName(typeof input === 'string' ? examples[input].split('/').pop() ?? '' : input.name)
    if (typeof input !== 'string' && input.size > 10 * 1024 * 1024) {
      setStatus(en ? 'The file exceeds 10 MB.' : 'Plik przekracza 10 MB.')
      return
    }

    setBusy(true)
    try {
      let bytes: ArrayBuffer
      if (typeof input === 'string') {
        const response = await fetch(examples[input])
        if (!response.ok) throw new Error('Sample PDF unavailable')
        bytes = await response.arrayBuffer()
      } else {
        bytes = await input.arrayBuffer()
      }
      const pdfjs = await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
      const task = pdfjs.getDocument({ data: bytes, useSystemFonts: true })
      const extracted: LeasePage[] = []
      try {
        const pdf = await task.promise
        if (pdf.numPages > MAX_LEASE_PAGES) {
          setStatus(en ? 'The document exceeds 60 pages.' : 'Dokument przekracza 60 stron.')
          return
        }
        let length = 0
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n)
          const content = await page.getTextContent()
          const text = content.items.map(i => 'str' in i ? i.str : '').join(' ').trim()
          length += text.length
          if (length > MAX_LEASE_TEXT) {
            setStatus(en ? 'The extracted text exceeds 100,000 characters.' : 'Tekst przekracza 100 000 znaków.')
            return
          }
          extracted.push({ page: n, text })
          page.cleanup()
        }
        setPages(extracted)
      } finally { await task.destroy() }
    } catch {
      setStatus(en ? 'Could not read the file. Choose an unlocked PDF.' : 'Nie udało się odczytać pliku. Wybierz PDF bez hasła.')
    } finally { setBusy(false) }
  }

  async function analyze() {
    setAiBusy(true)
    setAiError('')
    setFindings([])
    try {
      const response = await fetch('/api/lease', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pages, lang }),
        signal: AbortSignal.timeout(52000),
      })
      const data = await response.json()
      if (response.ok) setFindings(data.findings)
      else setAiError((aiErrors[data.code] ?? aiErrors.unavailable)[en ? 1 : 0])
    } catch {
      setAiError(aiErrors.unavailable[en ? 1 : 0])
    } finally { setAiBusy(false) }
  }

  return (
    <>
      <Header />
      <main className={styles.workspace}>
        <Link href="/" className={styles.back}><ArrowLeft size={16} aria-hidden="true" />{t.backHome.replace(/^←\s*/, '')}</Link>
        <header className={styles.heading}>
          <div className={styles.icon}><FileSearch size={27} aria-hidden="true" /></div>
          <div>
            <h1>{en ? 'Review your lease' : 'Sprawdź umowę najmu'}</h1>
            <p>{en ? 'Review your obligations and flag clauses worth clarifying.' : 'Sprawdź swoje obowiązki i zapisy, które warto wyjaśnić przed podpisaniem.'}</p>
          </div>
        </header>

        <section className={styles.upload} aria-label={en ? 'Lease PDF' : 'Umowa PDF'}>
          <div className={styles.fileIcon}><FileText size={28} aria-hidden="true" /></div>
          <div className={styles.uploadBody}>
            <h2>{en ? 'Lease document' : 'Dokument umowy'}</h2>
            <p>{en ? 'PDF with selectable text · up to 10 MB and 60 pages' : 'PDF z warstwą tekstową · do 10 MB i 60 stron'}</p>
            <div className={styles.actions}>
              <input ref={fileInput} type="file" accept=".pdf,application/pdf" hidden
                onChange={event => {
                  const file = event.currentTarget.files?.[0]
                  event.currentTarget.value = ''
                  if (file) void review(file)
                }} />
              <button type="button" className={styles.primary} disabled={busy || aiBusy} onClick={() => fileInput.current?.click()}>
                <Upload size={17} aria-hidden="true" />{en ? 'Choose PDF' : 'Wybierz PDF'}
              </button>
              <button type="button" className={styles.secondary} disabled={busy || aiBusy} onClick={() => void review('broad')}>
                {en ? 'Example: full renovation' : 'Przykład: remont całego lokalu'}
              </button>
              <button type="button" className={styles.secondary} disabled={busy || aiBusy} onClick={() => void review('limited')}>
                {en ? 'Example: documented damage' : 'Przykład: udokumentowane szkody'}
              </button>
            </div>
          </div>
          <p className={styles.privacy}><LockKeyhole size={15} aria-hidden="true" />
            {en ? 'The PDF is read in your browser. You can choose to send its extracted text to Gemini.' : 'PDF jest odczytywany w przeglądarce. Ty decydujesz, czy wysłać odczytany tekst do Gemini.'}
          </p>
        </section>

        <p className={styles.status} role="status">
          {busy ? (en ? 'Reading the document…' : 'Odczytywanie dokumentu…') : status}
        </p>

        {pages.length > 0 && (
          <section aria-labelledby="lease-findings" className={styles.results}>
            <div className={styles.resultsHeading}>
              <h2 id="lease-findings">{en ? 'Lease review' : 'Przegląd umowy'}</h2>
              <p>{documentName} · {readablePages.length}/{pages.length} {en ? 'pages with text' : 'stron z tekstem'}</p>
              {missingPages.length > 0 && (
                <p>{en ? 'Pages requiring OCR' : 'Strony wymagające OCR'} · {missingPages.join(', ')}</p>
              )}
            </div>

            {readablePages.length > 0 && <>
              <div className={styles.summary}>
                <h3>{warnings.length > 0
                  ? (en ? 'Priority clauses to clarify' : 'Zapisy do wyjaśnienia w pierwszej kolejności')
                  : (en ? 'No obvious broad obligation detected' : 'Nie wykryto oczywistego szerokiego obowiązku')}</h3>
                {warnings.length > 0 && <Evidence evidence={warnings.slice(0, 3)} en={en}/>}
                <p>{en ? 'The preliminary review matches text patterns. Check the original contract and whether any references apply.' : 'Przegląd wstępny wykrywa wzorce w tekście. Sprawdź treść umowy i zastosowanie wskazanych przepisów.'}</p>
                {totalText <= MAX_LEASE_TEXT && <button type="button" className={styles.primary} onClick={analyze} disabled={aiBusy}>
                  {aiBusy ? (en ? 'Analyzing…' : 'Analizowanie…') :
                    (en ? 'Send extracted text to Gemini' : 'Wyślij odczytany tekst do Gemini')}
                </button>}
                {aiError && <p role="status">{aiError}</p>}
              </div>

              {findings.length > 0 && <section aria-label={en ? 'Gemini report' : 'Raport Gemini'} className={styles.results}>
                <h3>{en ? 'Gemini report' : 'Raport Gemini'}</h3>
                {findings.map((item, index) => (
                  <article className={styles.finding} key={index}>
                    <div className={styles.clause}>
                      <span className={styles.caption}>{priorityLabels[item.priority][en ? 1 : 0]}</span>
                      <p>{item.explanation}</p><Evidence evidence={item.evidence} en={en}/>
                    </div>
                    <div className={styles.law}>
                      {item.sources.length ? <Law ids={item.sources}/> :
                        <p>{en ? 'No matching source in the current collection.' : 'Brak pasującego przepisu w obecnej bazie.'}</p>}
                    </div>
                    {item.question && <div className={styles.followUp}>{item.question}</div>}
                  </article>
                ))}
              </section>}

              <h3>{en ? 'Preliminary review by topic' : 'Przegląd wstępny według tematów'}</h3>
              {report.map(({ topic, matches, warnings, related, ids }) => (
                <details open={warnings.length > 0} className={styles.topic} key={topic.id}>
                  <summary>{en ? topic.en : topic.pl}<span>{matches.length}</span></summary>
                  {matches.length ? <article className={styles.finding}>
                    <div className={styles.clause}>
                      <Evidence evidence={matches} en={en}/>
                      {related.length > 0 && <>
                        <h4>{en ? 'Related clauses' : 'Powiązane zapisy'}</h4>
                        <Evidence evidence={related} en={en}/>
                      </>}
                    </div>
                    <div className={styles.law}><Law ids={ids}/></div>
                    <div className={styles.followUp}>{topic.question[en ? 1 : 0]}</div>
                  </article> : <p>{en ? 'No matching wording in readable pages.' : 'Brak dopasowań na odczytanych stronach.'}</p>}
                </details>
              ))}
            </>}
          </section>
        )}
      </main>
    </>
  )
}
