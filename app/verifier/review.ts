import { sources, type SourceId } from './sources'

export const MAX_LEASE_PAGES = 60
export const MAX_LEASE_TEXT = 100_000

export const topics = [
  { id: 'money', pl: 'Czynsz, opłaty i kaucja', en: 'Rent, fees and deposit', match: /czynsz|op[łl]at|media|kaucj|podwyż|potrąc/i, sources: ['deposit', 'rent'], question: ['Jakie opłaty są dodatkowe i kiedy mogą się zmienić?', 'Which fees are extra and when can they change?'] },
  { id: 'return', pl: 'Naprawy i zwrot lokalu', en: 'Repairs and move-out', match: /napraw|remont|odnowi|zuży|uszkodz|protokół|protokoł|zdawczo|oddani|zwr[oó]t lokalu/i, sources: ['repairs', 'wear', 'handover'], question: ['Jakie prace wykonuję przy wyprowadzce i jak zostaną rozliczone?', 'Which work is expected at move-out and how will it be charged?'] },
  { id: 'end', pl: 'Czas trwania i wypowiedzenie', en: 'Term and termination', match: /wypowiedz|rozwiąz|okres najmu|czas oznaczon|czas nieoznaczon|kar[ayę] umown/i, sources: ['notice', 'ownerNotice'], question: ['W jakich sytuacjach mogę wcześniej zakończyć najem i jakie są koszty?', 'When can I end the lease early, and what would it cost?'] },
  { id: 'access', pl: 'Dostęp do lokalu i załączniki', en: 'Access and attachments', match: /wejś[ćc]|wstęp do lokalu|wizyt|klucz|awari|załącznik|regulamin/i, sources: ['access'], question: ['Jak uzgadniamy wizyty i gdzie są wskazane załączniki?', 'How are visits agreed and where are the referenced attachments?'] },
] as const

export type TopicId = typeof topics[number]['id']
export interface LeasePage { page: number; text: string }
export interface Quote { page: number; quote: string }
export const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()

const broadWork = /(?:remont|odnowi|malow|odmalow).*ca[łl]|wszystk\w* napraw|niezależnie od stanu|wed[łl]ug uznania|dowolnym czasie/i
const relatedReturn = /kaucj|potrąc|protok[oó]ł|załącznik/i

export function reviewLease(pages: LeasePage[]) {
  const clauses = pages.flatMap(({ page, text }) =>
    normalize(text).split(/(?<=[.!?;])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ§])|(?=§\s*\d)/)
      .filter(Boolean).map(quote => ({ page, quote })))
  const allText = pages.map(page => page.text).join(' ')
  const special: SourceId[] = []
  if (/najm\w* okazjonaln|najem okazjonaln/i.test(allText)) special.push('occasional')
  if (/najm\w* instytucjonaln|najem instytucjonaln/i.test(allText)) special.push('institutional')

  return topics.map(topic => {
    const matches = clauses.filter(clause => topic.match.test(clause.quote))
    const warnings = matches.filter(clause => broadWork.test(clause.quote))
    const related = topic.id === 'return' && warnings.length
      ? clauses.filter(clause => relatedReturn.test(clause.quote) && !matches.includes(clause)).slice(0, 3) : []
    const ids: SourceId[] = matches.length ? [...topic.sources] : []
    if (matches.length && (topic.id === 'money' || topic.id === 'end')) ids.push(...special)
    if (warnings.length) ids.push('unfair')
    return { topic, matches, warnings, related, ids }
  })
}

export interface AiFinding {
  topic: TopicId
  priority: 'high' | 'review' | 'clear'
  explanation: string
  question: string
  evidence: Quote[]
  sources: SourceId[]
}

export function groundedFindings(value: unknown, pages: LeasePage[], allowed: Set<SourceId>): AiFinding[] | null {
  if (!Array.isArray(value) || !value.length || value.length > 12) return null
  const byPage = new Map(pages.map(page => [page.page, normalize(page.text)]))
  for (const item of value) {
    if (!item || !topics.some(topic => topic.id === item.topic) ||
      !['high', 'review', 'clear'].includes(item.priority) ||
      typeof item.explanation !== 'string' || !item.explanation.trim() || item.explanation.length > 1600 ||
      typeof item.question !== 'string' || item.question.length > 600 ||
      !Array.isArray(item.evidence) || item.evidence.length < 1 || item.evidence.length > 4 ||
      !item.evidence.every((e: Quote) => e && typeof e.quote === 'string' &&
        normalize(e.quote).length >= 12 && e.quote.length <= 1200 && byPage.get(e.page)?.includes(normalize(e.quote))) ||
      !Array.isArray(item.sources) || item.sources.length > 5 ||
      !item.sources.every((id: SourceId) => allowed.has(id) && Object.hasOwn(sources, id))) return null
  }
  return value
}
