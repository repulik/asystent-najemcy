export type Lang = 'pl' | 'en'

export interface Translations {
  // Header
  appName: string
  langToggle: string

  // Landing - Hero
  heroTitle: string
  heroSubtitle: string

  // Landing - Module Cards
  module1Title: string
  module1Desc: string
  module1Badge: string
  module2Title: string
  module2Desc: string
  module2Badge: string

  // Landing - Stats
  statsTitle: string
  stat1Value: string
  stat1Label: string
  stat2Value: string
  stat2Label: string
  stat3Value: string
  stat3Label: string

  // Detector
  detectorBadge: string
  detectorTitle: string
  detectorSubtitle: string
  formLabel: string
  formLabelHint: string
  textareaPlaceholder: string
  charCount: string
  imageUploadLabel: string
  analyzeBtn: string
  analyzingBtn: string
  loadExampleBtn: string
  errorPrefix: string
  invalidTitle: string
  timeoutError: string
  unknownError: string

  // Results
  summaryTitle: string
  summaryPrice: string
  summaryArea: string
  summaryLocation: string
  summaryContact: string
  riskLow: string
  riskMedium: string
  riskHigh: string
  confidenceLabel: string
  realCostTitle: string
  costRent: string
  costAdmin: string
  costTotal: string
  signalsTitle: string
  noSignals: string
  expatTitle: string
  expatYes: string
  expatNo: string
  checklistTitle: string
  missingInfoTitle: string
  imageAnalysisTitle: string
  missingPhotosTitle: string
  mapTitle: string
  mapNotFound: string
  mapLoading: string

  // Verifier
  verifierTitle: string
  verifierSubtitle: string
  verifierDesc: string
  backHome: string

  // Footer
  footerText: string
}

export const pl: Translations = {
  appName: 'Asystent Najemcy',
  langToggle: 'EN',

  heroTitle: 'Twój inteligentny asystent\nw wynajmie nieruchomości',
  heroSubtitle: 'Wykorzystaj AI do analizy ogłoszeń i ochrony przed oszustwami na rynku wynajmu.',

  module1Title: 'Moduł 1: Detektor Scamu',
  module1Desc: 'Wklej treść ogłoszenia — AI przeanalizuje je pod kątem sygnałów oszustwa, oszacuje koszty i oceni wiarygodność.',
  module1Badge: 'Aktywny',
  module2Title: 'Moduł 2: Weryfikator Prawny Umów',
  module2Desc: 'Prześlij umowę najmu — AI sprawdzi klauzule abuzywne, brakujące zapisy i zgodność z polskim prawem.',
  module2Badge: 'Wkrótce',

  statsTitle: 'Statystyki Systemu',
  stat1Value: '150+',
  stat1Label: 'Przeanalizowanych ofert',
  stat2Value: '42',
  stat2Label: 'Wykryte oszustwa',
  stat3Value: '90%',
  stat3Label: 'Oszczędność czasu',

  detectorBadge: '🔍 Moduł 1',
  detectorTitle: 'Detektor Scamu',
  detectorSubtitle: 'Wklej treść ogłoszenia — AI przeanalizuje je pod kątem sygnałów oszustwa',
  formLabel: 'Treść ogłoszenia',
  formLabelHint: '(wklej pełen tekst z portalu lub wiadomości)',
  textareaPlaceholder: 'Np. Oferuje 2-pokojowe mieszkanie w centrum, cena 900 zł all-inclusive, jestem za granicą, wyślę klucze po wpłacie kaucji...',
  charCount: 'znaków',
  imageUploadLabel: 'Dodaj zdjęcia z ogłoszenia (opcjonalnie, maks. 5)',
  analyzeBtn: 'Analizuj ogłoszenie',
  analyzingBtn: 'Analizuję…',
  loadExampleBtn: 'Wczytaj przykładowe ogłoszenie',
  errorPrefix: 'Błąd:',
  invalidTitle: 'Nieprawidłowe ogłoszenie',
  timeoutError: 'Przekroczono limit czasu (60 s). Spróbuj ponownie.',
  unknownError: 'Nieznany błąd',

  summaryTitle: 'Podsumowanie ogłoszenia',
  summaryPrice: 'Cena',
  summaryArea: 'Metraż',
  summaryLocation: 'Lokalizacja',
  summaryContact: 'Kontakt',
  riskLow: 'NISKIE RYZYKO',
  riskMedium: 'ŚREDNIE RYZYKO',
  riskHigh: 'WYSOKIE RYZYKO',
  confidenceLabel: 'Pewność oceny:',
  realCostTitle: 'Rzeczywiste koszty miesięczne',
  costRent: 'Czynsz najmu',
  costAdmin: 'Opłaty admin. / eksploatacyjne',
  costTotal: 'Szacowany koszt całkowity',
  signalsTitle: 'Wykryte sygnały',
  noSignals: 'Nie wykryto żadnych podejrzanych sygnałów.',
  expatTitle: 'Expat Friendly',
  expatYes: 'TAK',
  expatNo: 'NIE',
  checklistTitle: 'Pytania do wynajmującego',
  missingInfoTitle: 'Czego brakuje w ogłoszeniu',
  imageAnalysisTitle: 'Analiza zdjęć',
  missingPhotosTitle: 'Czego brakuje na zdjęciach w stosunku do opisu',
  mapTitle: 'Lokalizacja na mapie',
  mapNotFound: 'Nie udało się zlokalizować adresu na mapie.',
  mapLoading: 'Ładowanie mapy…',

  verifierTitle: 'Weryfikator Prawny Umów',
  verifierSubtitle: 'Wkrótce dostępny',
  verifierDesc: 'Moduł weryfikacji prawnej umów najmu jest w trakcie tworzenia. Prześlij swoją umowę, a AI sprawdzi klauzule abuzywne, brakujące zapisy i zgodność z polskim prawem.',
  backHome: '← Wróć do strony głównej',

  footerText: 'Asystent Najemcy — prototyp na potrzeby pracy inżynierskiej · Powered by Gemini AI',
}

export const en: Translations = {
  appName: 'Tenant Assistant',
  langToggle: 'PL',

  heroTitle: 'Your intelligent assistant\nfor property rentals',
  heroSubtitle: 'Use AI to analyze listings and protect yourself from scams on the rental market.',

  module1Title: 'Module 1: Scam Detector',
  module1Desc: 'Paste the listing text — AI will analyze it for scam signals, estimate costs, and assess credibility.',
  module1Badge: 'Active',
  module2Title: 'Module 2: Legal Contract Verifier',
  module2Desc: 'Upload a rental contract — AI will check for abusive clauses, missing provisions, and compliance with Polish law.',
  module2Badge: 'Coming Soon',

  statsTitle: 'System Statistics',
  stat1Value: '150+',
  stat1Label: 'Analyzed listings',
  stat2Value: '42',
  stat2Label: 'Scams detected',
  stat3Value: '90%',
  stat3Label: 'Time saved',

  detectorBadge: '🔍 Module 1',
  detectorTitle: 'Scam Detector',
  detectorSubtitle: 'Paste a rental listing — AI will analyze it for scam signals',
  formLabel: 'Listing text',
  formLabelHint: '(paste the full text from a portal or message)',
  textareaPlaceholder: 'E.g. Offering a beautiful 2-room apartment in the city center, price 900 PLN all-inclusive, I\'m abroad, will send keys after deposit...',
  charCount: 'characters',
  imageUploadLabel: 'Add photos from the listing (optional, max 5)',
  analyzeBtn: 'Analyze listing',
  analyzingBtn: 'Analyzing…',
  loadExampleBtn: 'Load example listing',
  errorPrefix: 'Error:',
  invalidTitle: 'Invalid listing',
  timeoutError: 'Request timed out (60s). Please try again.',
  unknownError: 'Unknown error',

  summaryTitle: 'Listing Summary',
  summaryPrice: 'Price',
  summaryArea: 'Area',
  summaryLocation: 'Location',
  summaryContact: 'Contact',
  riskLow: 'LOW RISK',
  riskMedium: 'MEDIUM RISK',
  riskHigh: 'HIGH RISK',
  confidenceLabel: 'Confidence:',
  realCostTitle: 'Actual Monthly Costs',
  costRent: 'Base rent',
  costAdmin: 'Admin / utility fees',
  costTotal: 'Estimated total cost',
  signalsTitle: 'Detected Signals',
  noSignals: 'No suspicious signals detected.',
  expatTitle: 'Expat Friendly',
  expatYes: 'YES',
  expatNo: 'NO',
  checklistTitle: 'Questions for the Landlord',
  missingInfoTitle: 'Missing Information in the Listing',
  imageAnalysisTitle: 'Photo Analysis',
  missingPhotosTitle: 'Missing items on photos compared to description',
  mapTitle: 'Location on Map',
  mapNotFound: 'Could not locate the address on the map.',
  mapLoading: 'Loading map…',

  verifierTitle: 'Legal Contract Verifier',
  verifierSubtitle: 'Coming Soon',
  verifierDesc: 'The legal contract verification module is under development. Upload your rental contract and AI will check for abusive clauses, missing provisions, and compliance with Polish law.',
  backHome: '← Back to home page',

  footerText: 'Tenant Assistant — engineering thesis prototype · Powered by Gemini AI',
}

export function getTranslations(lang: Lang): Translations {
  return lang === 'pl' ? pl : en
}
