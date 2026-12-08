export const sources = [
  {
    id: 'deposit', title: 'Ustawa o ochronie praw lokatorów · art. 6 ust. 4',
    url: 'https://eli.gov.pl/api/acts/DU/2023/725/text.html',
    law: 'Kaucja podlega zwrotowi w ciągu miesiąca od dnia opróżnienia lokalu lub nabycia jego własności przez najemcę, po potrąceniu należności wynajmującego z tytułu najmu lokalu.',
    terms: /kaucj/i, question: 'Kiedy i według jakich zasad zostanie rozliczona kaucja?'
  },
  {
    id: 'repairs', title: 'Kodeks cywilny · art. 662 § 1–2',
    url: 'https://eli.gov.pl/api/acts/DU/2024/1061/text.html',
    law: 'Drobne nakłady połączone ze zwykłym używaniem rzeczy obciążają najemcę.',
    terms: /napraw|remont|nakład/i, question: 'Które naprawy obciążają najemcę i jak rozróżnia się ich zakres?'
  }
]

export interface Finding { page: number; quote: string; source: number }
export function retrieve(text: string, page: number): Finding[] {
  const findings: Finding[] = []
  for (const sentence of text.split(/(?<=[.!?;])\s+|(?=§\s*\d)/)) {
    const quote = sentence.trim()
    sources.forEach((source, index) => {
      if (source.terms.test(quote)) findings.push({ page, quote, source: index })
    })
  }
  return findings
}
