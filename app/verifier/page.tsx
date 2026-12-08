'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, FileSearch, FileText, LockKeyhole, Upload } from 'lucide-react'
import styles from './verifier.module.css'
import Header from '../components/Header'
import { useLanguage } from '../i18n/LanguageContext'
import { Finding, retrieve, sources } from './sources'

function Clause({ item, en }: { item: Finding; en: boolean }) {
  const source = sources[item.source]
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  async function explain() {
    setBusy(true)
    try {
      const response = await fetch('/api/lease', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item) })
      const data = await response.json()
      setAnswer(response.ok ? data.explanation : data.error)
    } catch { setAnswer(en ? 'Connection failed.' : 'Błąd połączenia.') }
    finally { setBusy(false) }
  }
  return (
    <article className={styles.finding}>
      <div className={styles.clause}>
        <span className={styles.caption}>{en ? 'Contract · page' : 'Umowa · strona'} {item.page}</span>
        <blockquote>{item.quote}</blockquote>
      </div>
      <div className={styles.law}>
        <a href={source.url} target="_blank" rel="noreferrer">
          {source.title} <ArrowUpRight size={15} aria-hidden="true" />
        </a>
        <blockquote>{source.law}</blockquote>
      </div>
      <div className={styles.followUp}>
        <span className={styles.caption}>{en ? 'Ask the landlord' : 'Zapytaj wynajmującego'}</span>
        <p>{source.question}</p>
        {item.quote.length <= 4000 && (
          <button type="button" className={styles.explain} disabled={busy} onClick={explain}>
            {busy ? (en ? 'Waiting for Gemini…' : 'Oczekiwanie na Gemini…') :
              (en ? 'Send excerpt to Gemini' : 'Wyślij cytat do Gemini')}
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        )}
        {answer && <p className={styles.answer} role="status">{answer}</p>}
      </div>
    </article>
  )
}

export default function VerifierPage() {
  const { t, lang } = useLanguage()
  const en = lang === 'en'
  const [findings, setFindings] = useState<Finding[]>([])
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [documentName, setDocumentName] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  async function review(input?: File | 'example') {
    setFindings([])
    setStatus('')
    if (!input) return
    setDocumentName(input === 'example' ? 'umowa-testowa.pdf' : input.name)
    if (input !== 'example' && input.size > 10 * 1024 * 1024) { setStatus('PDF > 10 MB'); return }
    setBusy(true)
    try {
      const bytes = input === 'example'
        ? await (await fetch('/examples/umowa-testowa.pdf')).arrayBuffer()
        : await input.arrayBuffer()
      const pdfjs = await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
      const task = pdfjs.getDocument({ data: bytes, useSystemFonts: true })
      const results: Finding[] = []
      const empty: number[] = []
      try {
        const pdf = await task.promise
        if (pdf.numPages > 60) throw new Error('PDF > 60 stron / pages')
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n)
          const content = await page.getTextContent()
          const text = content.items.map(i => 'str' in i ? i.str : '').join(' ').trim()
          if (!text) empty.push(n)
          results.push(...retrieve(text, n))
          page.cleanup()
        }
        setFindings(results)
        setStatus((en ? 'Matching excerpts: ' : 'Dopasowane fragmenty: ') + results.length +
          (empty.length ? (en ? '. Pages without text (OCR required): ' : '. Strony bez tekstu (wymagają OCR): ') + empty.join(', ') : ''))
      } finally { await task.destroy() }
    } catch { setStatus(en ? 'Could not read the file. Choose an unlocked PDF with up to 60 pages.' : 'Nie udało się odczytać pliku. Wybierz PDF bez hasła, do 60 stron.') }
    finally { setBusy(false) }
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
            <p>{en ? 'Compare deposit and repair clauses with Polish law.' : 'Porównaj zapisy o kaucji i naprawach z polskimi przepisami.'}</p>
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
              <button type="button" className={styles.primary} disabled={busy} onClick={() => fileInput.current?.click()}>
                <Upload size={17} aria-hidden="true" />{en ? 'Choose PDF' : 'Wybierz PDF'}
              </button>
              <button type="button" className={styles.secondary} disabled={busy} onClick={() => void review('example')}>
                {en ? 'Review a sample PDF' : 'Sprawdź przykładową umowę PDF'}
              </button>
            </div>
          </div>
          <p className={styles.privacy}><LockKeyhole size={15} aria-hidden="true" />
            {en ? 'The PDF is read in your browser. You choose whether to send an excerpt to Gemini.' : 'PDF jest odczytywany w przeglądarce. Ty decydujesz, czy wysłać cytat do Gemini.'}
          </p>
        </section>

        <p className={styles.status} role="status">
          {busy ? (en ? 'Reading the document…' : 'Odczytywanie dokumentu…') : status}
        </p>

        {findings.length > 0 && (
          <section aria-labelledby="lease-findings" className={styles.results}>
            <div className={styles.resultsHeading}>
              <h2 id="lease-findings">{en ? 'Clauses to review' : 'Zapisy do sprawdzenia'}</h2>
              <p>{documentName}</p>
            </div>
            {findings.map((item, index) => <Clause key={index} item={item} en={en} />)}
          </section>
        )}
      </main>
    </>
  )
}
