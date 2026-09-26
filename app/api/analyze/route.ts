import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI, Part } from '@google/generative-ai'

const SYSTEM_PROMPT = `Jesteś ekspertem ds. bezpieczeństwa w wynajmie nieruchomości i analizy ogłoszeń.

KROK 1 — WALIDACJA:
Oceń, czy tekst dotyczy ogłoszenia o wynajmie nieruchomości (mieszkanie, dom, pokój, lokal).
- Jeśli NIE (bzdury, inny temat, spam, za mało treści), zwróć WYŁĄCZNIE:
  { "is_valid": false, "error_message": "Ten tekst nie wygląda jak ogłoszenie o wynajmie nieruchomości." }
- Jeśli TAK, kontynuuj analizę i zwróć pełny JSON poniżej.

KROK 2 — PEŁNA ANALIZA (tylko jeśli is_valid: true):
Zwróć odpowiedź WYŁĄCZNIE w formacie JSON (bez markdown, bez \`\`\`json):

{
  "is_valid": true,
  "summary": {
    "price": "<cena czynszu z ogłoszenia lub 'brak danych'>",
    "area": "<metraż lub 'brak danych'>",
    "location": "<adres/dzielnica/miasto lub 'brak danych'>",
    "contact": "<telefon/email/forma kontaktu lub 'brak danych'>",
    "city": "<nazwa miasta wyodrębniona z ogłoszenia, np. 'Warszawa', 'Kraków', 'Gdańsk' lub 'brak danych'>",
    "district": "<dzielnica lub okolica wyodrębniona z ogłoszenia, np. 'Śródmieście', 'Mokotów', 'Stare Miasto' lub 'brak danych'>"
  },
  "risk_level": "NISKIE|SREDNIE|WYSOKIE",
  "confidence_percent": <0-100>,
  "signals": [
    { "signal": "<nazwa>", "explanation": "<wyjaśnienie>" }
  ],
  "checklist_questions": ["<pytanie do wynajmującego>"],
  "real_cost": {
    "base_rent": "<czynsz najmu z ogłoszenia lub 'brak danych'>",
    "admin_fees": "<opłaty admin/eksploatacyjne lub 'brak danych'>",
    "estimated_total": "<suma wszystkich kosztów lub 'brak danych'>"
  },
  "expat_friendly": {
    "is_friendly": <true|false>,
    "reason": "<wyjaśnienie>"
  },
  "missing_info": ["<brakująca kluczowa informacja>"],
  "image_analysis": "<ogólny werdykt o zdjęciach lub 'Brak zdjęć do analizy'>",
  "missing_on_photos": ["<element wspomniany w tekście, którego NIE WIDAĆ na zdjęciach, np. 'opis obiecuje balkon, brak zdjęć balkonu'>"]
}

ZASADY:
- summary: wyciągnij konkrety wprost z tekstu, bez lania wody
- summary.city: wyodrębnij MIASTO z tekstu ogłoszenia. Jeśli jest podane — wpisz dokładną nazwę miasta. Jeśli nie ma — 'brak danych'.
- summary.district: wyodrębnij DZIELNICĘ lub OKOLICĘ z tekstu ogłoszenia. Jeśli jest podana — wpisz dokładną nazwę. Jeśli nie ma — 'brak danych'.
- risk_level: NISKIE=brak sygnałów, SREDNIE=1-2 sygnały, WYSOKIE=3+ lub bardzo poważne
- signals: wykryte wzorce scamu (może być pusta lista)
- checklist_questions: 5-8 konkretnych pytań dla najemcy
- real_cost: base_rent + admin_fees = estimated_total; jeśli brak danych użyj 'brak danych' lub dopisek '(szacunek)'
- expat_friendly = false jeśli: umowa okazjonalna (trudna bez polskiego poręczyciela), 'tylko dla Polaków', wymagany meldunek, polska historia kredytowa
- missing_info: lista luk (kaucja, prowizja, okres najmu, adres, opłaty admin, dostępność); [] jeśli wszystko podane
- image_analysis: jeśli przesłano zdjęcia — ogólna ocena: ślady AI-generation, zdjęcia stockowe, ogólna wiarygodność; jeśli brak — 'Brak zdjęć do analizy'
- missing_on_photos: jeśli przesłano zdjęcia — lista elementów wymienionych w tekście ogłoszenia, których NIE WIDAĆ na żadnym ze zdjęć; np. 'opis mówi o balkonie, brak zdjęć balkonu', 'opis obiecuje nowy sprzęt AGD, którego nie widać na zdjęciach', 'brak zdjęć łazienki/kuchni mimo opisu standardu wykończenia'; jeśli brak zdjęć lub brak rozbieżności — zwróć []

SYGNAŁY SCAMU do sprawdzenia:
- Nierealistycznie niska cena (np. 2-pokojowe w centrum Warszawy za <1500 zł)
- Presja czasowa: "zarezerwuj teraz", "oferta ważna tylko dziś", "wiele zainteresowanych"
- Prośba o przedpłatę/kaucję przed obejrzeniem mieszkania
- Brak dokładnego adresu
- Właściciel za granicą, niemożność osobistego spotkania
- Prośba o dane osobowe przed spotkaniem
- Zbyt idealne warunki (wszystkie rachunki w niskiej cenie, nowe AGD itp.)
- Kontakt tylko przez email / komunikatory

Odpowiedź musi być TYLKO czystym JSON-em, zero tekstu przed lub po.`

const MODEL = 'gemini-3.5-flash'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { text, images } = body as {
      text: string
      images?: Array<{ data: string; mimeType: string }>
    }

    if (!text || text.trim().length < 10) {
      return NextResponse.json(
        { error: 'Treść ogłoszenia jest za krótka.' },
        { status: 400 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Brak klucza GEMINI_API_KEY w zmiennych środowiskowych.' },
        { status: 500 }
      )
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({
      model: MODEL,
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    })

    // Build multimodal content parts
    const parts: Part[] = [
      {
        text: `Przeanalizuj następujące ogłoszenie o wynajmie:\n\n${text}`,
      },
    ]

    if (images && images.length > 0) {
      parts.push({ text: `\nDo ogłoszenia dołączono ${images.length} zdjęcie(a). Przeanalizuj je zgodnie z instrukcjami.` })
      for (const img of images) {
        parts.push({
          inlineData: {
            data: img.data,
            mimeType: img.mimeType,
          },
        })
      }
    }

    const result = await model.generateContent({ contents: [{ role: 'user', parts }] })

    const raw = result.response.text()

    let parsed
    try {
      parsed = JSON.parse(raw)
    } catch {
      const match = raw.match(/\{[\s\S]*\}/)
      if (match) {
        parsed = JSON.parse(match[0])
      } else {
        throw new Error('Nie udało się sparsować odpowiedzi modelu.')
      }
    }

    return NextResponse.json(parsed)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Nieznany błąd'
    console.error('[analyze] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
