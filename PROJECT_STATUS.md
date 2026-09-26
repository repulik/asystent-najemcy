# 📋 PROJECT_STATUS.md — Asystent Najemcy

> Ostatnia aktualizacja: 22.09.2026

---

## 1. Opis Projektu

**Asystent Najemcy** to webowa aplikacja AI wspomagająca osoby szukające mieszkań na wynajem w Polsce. Głównym celem projektu jest ochrona najemców przed oszustwami (scamami) na rynku wynajmu nieruchomości.

Aplikacja umożliwia wklejenie treści ogłoszenia o wynajmie, a sztuczna inteligencja (Google Gemini) analizuje je pod kątem sygnałów oszustwa, generując szczegółowy raport z oceną ryzyka, szacunkowymi kosztami, listą brakujących informacji oraz pytaniami do wynajmującego.

Projekt realizowany jest jako **prototyp na potrzeby pracy inżynierskiej**.

---

## 2. Wykorzystane Technologie

| Kategoria | Technologia | Wersja | Opis |
|---|---|---|---|
| **Framework** | Next.js (App Router) | 16.3.4 | Framework React z renderowaniem serwerowym i routingiem opartym na plikach |
| **Język** | TypeScript | ^5 | Statyczne typowanie dla bezpieczeństwa kodu |
| **Biblioteka UI** | React | ^18 | Biblioteka do budowy interfejsów użytkownika |
| **Stylizacja** | Vanilla CSS | — | Ręcznie napisane style z custom properties (zmienne CSS), glassmorphism, gradienty |
| **Typografia** | Google Fonts (Inter) | wght 400–900 | Nowoczesna czcionka sans-serif z pełnym zakresem grubości |
| **Ikony** | Lucide React | ^1.39.0 | Zestaw ikon SVG jako komponenty React |
| **AI / LLM** | Google Gemini API | ^0.15.0 | Model `gemini-3.5-flash` do analizy ogłoszeń |
| **Mapy** | React Leaflet + Leaflet | ^4.2.1 / ^1.9.4 | Interaktywna mapa OpenStreetMap do wyświetlania lokalizacji |
| **Geokodowanie** | Nominatim (OpenStreetMap) | API | Darmowe geokodowanie adresów (miasto + dzielnica → współrzędne) |
| **Internacjonalizacja** | React Context (własna implementacja) | — | Przełącznik PL/EN z pełnym słownikiem tłumaczeń (150+ kluczy) |
| **Hosting** | Vercel | — | Platforma serverless do wdrożenia aplikacji Next.js |

---

## 3. Zrealizowane Funkcje

### 🏠 Strona Główna (Landing Page) — `/`
- Przyklejony nagłówek (sticky header) z efektem glassmorphism, logotypem aplikacji i przełącznikiem języka PL/EN
- Sekcja Hero z gradientowym tytułem i opisem projektu
- Dwie karty modułów z animacjami hover:
  - **Moduł 1: Detektor Scamu** — aktywny, przekierowuje do `/detector`
  - **Moduł 2: Weryfikator Prawny Umów** — oznaczony jako „Wkrótce", przekierowuje do `/verifier`
- Sekcja **Statystyki Systemu** z 3 kartami danych (mock data):
  - 150+ przeanalizowanych ofert
  - 42 wykryte oszustwa
  - 90% oszczędność czasu
- Stopka z informacją o projekcie

### 🔍 Moduł 1: Detektor Scamu — `/detector`
- Pole tekstowe do wklejenia treści ogłoszenia z licznikiem znaków
- Upload zdjęć z ogłoszenia (do 5 zdjęć, opcjonalnie)
- Przycisk analizy z animacją ładowania
- Przycisk „Wczytaj przykładowe ogłoszenie" (demo)
- Skrót klawiszowy Ctrl+Enter / Cmd+Enter do uruchomienia analizy
- **Wyniki analizy AI**:
  - 📊 **Podsumowanie ogłoszenia** — cena, metraż, lokalizacja, kontakt
  - 🚦 **Poziom ryzyka** — NISKIE / ŚREDNIE / WYSOKIE z badge'em kolorystycznym i paskiem pewności (0–100%)
  - 💰 **Rzeczywiste koszty** — czynsz najmu, opłaty administracyjne, szacunkowy koszt całkowity
  - ⚠️ **Sygnały oszustwa** — lista wykrytych czerwonych flag z wyjaśnieniami
  - 🌍 **Expat Friendly** — ocena czy ogłoszenie jest przyjazne dla obcokrajowców
  - 📋 **Pytania do wynajmującego** — 5–8 konkretnych pytań weryfikacyjnych
  - ❌ **Brakujące informacje** — lista luk w ogłoszeniu
  - 🖼️ **Analiza zdjęć** — ocena wiarygodności zdjęć (AI-generation, stock, rozbieżności z opisem)
  - 🗺️ **Mapa lokalizacji** — interaktywna mapa Leaflet z markerem opartym na geokodowaniu miasta i dzielnicy

### 🔒 Moduł 2: Weryfikator Prawny Umów — `/verifier`
- Strona placeholder „Coming Soon" z ikoną budowy
- Opis planowanej funkcjonalności
- Link powrotny do strony głównej

### 🌐 Internacjonalizacja (i18n)
- Przełącznik języka PL / EN w nagłówku na każdej stronie
- React Context (`LanguageProvider`) zarządzający stanem języka
- Pełny słownik tłumaczeń (`translations.ts`) z 150+ kluczami obejmującymi wszystkie teksty UI
- Dynamiczna zmiana języka bez przeładowania strony

### 🎨 Interfejs użytkownika (UI/UX)
- Ciemna paleta kolorów (deep blue: `#0a1628`, `#0f1e38`)
- Efekty glassmorphism (`backdrop-filter: blur`) na nagłówku i kartach
- Responsywny design (media queries dla mobile/desktop)
- Animacje CSS: fadeSlideIn dla wyników, hover na kartach modułów, spinner ładowania
- Wysoki kontrast tekstu (`#f0f4ff` na ciemnym tle)
- Czcionka Inter z pełnym zakresem grubości (400–900)

---

## 4. Przepływ Danych (Data Flow) — Moduł 1: Detektor Scamu

```
┌─────────────────────────────────────────────────────────────────┐
│                     UŻYTKOWNIK (Przeglądarka)                   │
│                                                                 │
│  1. Wkleja tekst ogłoszenia + opcjonalnie dodaje zdjęcia        │
│  2. Kliknięcie "Analizuj ogłoszenie"                            │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│               KLIENT (app/detector/page.tsx)                    │
│                                                                 │
│  3. Konwersja zdjęć do Base64 (fileToBase64)                    │
│  4. Wysłanie żądania POST /api/analyze                          │
│     Body: { text: string, images: [{ data, mimeType }] }       │
│     Timeout: 60 sekund (AbortController)                        │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│           SERWER (app/api/analyze/route.ts)                     │
│                                                                 │
│  5. Walidacja: tekst min. 10 znaków                             │
│  6. Pobranie GEMINI_API_KEY z .env                              │
│  7. Konfiguracja modelu: gemini-3.5-flash                       │
│     - temperature: 0.2 (deterministyczne odpowiedzi)            │
│     - responseMimeType: application/json                        │
│  8. Budowa multimodalnego promptu:                              │
│     - System prompt: reguły analizy, schemat JSON, sygnały scamu│
│     - User parts: tekst ogłoszenia + inline images (jeśli są)   │
│  9. Wywołanie model.generateContent()                           │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GOOGLE GEMINI API                             │
│                                                                 │
│  10. Model analizuje tekst i zdjęcia                            │
│  11. Zwraca czysty JSON zgodny ze schematem:                    │
│      - is_valid, summary (+ city, district), risk_level,        │
│        confidence_percent, signals, checklist_questions,         │
│        real_cost, expat_friendly, missing_info,                  │
│        image_analysis, missing_on_photos                         │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│           SERWER (app/api/analyze/route.ts)                     │
│                                                                 │
│  12. Parsowanie odpowiedzi JSON (z fallback na regex match)     │
│  13. Zwrócenie NextResponse.json(parsed) do klienta             │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│               KLIENT (app/detector/page.tsx)                    │
│                                                                 │
│  14. Aktualizacja stanu React (setResult)                       │
│  15. Renderowanie sekcji wyników:                               │
│      - Podsumowanie, ryzyko, koszty, sygnały, checklist, etc.   │
│  16. Jeśli city/district dostępne → lazy-load LocationMap       │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│           MAPA (app/components/LocationMap.tsx)                  │
│                                                                 │
│  17. Fetch do Nominatim API:                                    │
│      GET nominatim.openstreetmap.org/search?q={district},{city} │
│  18. Otrzymanie współrzędnych (lat, lng)                        │
│  19. Renderowanie MapContainer + TileLayer + Marker              │
│      (OpenStreetMap tiles, zoom 13)                              │
└─────────────────────────────────────────────────────────────────┘
```

### Szczegóły techniczne promptu AI

System prompt (`SYSTEM_PROMPT`) zawiera:
- **Krok 1 — Walidacja**: sprawdzenie czy tekst dotyczy ogłoszenia o wynajmie
- **Krok 2 — Pełna analiza**: ścisły schemat JSON z 12 polami
- **Listę 8 sygnałów scamu** do weryfikacji (nierealna cena, presja czasowa, przedpłata, brak adresu, właściciel za granicą, etc.)
- **Zasady ekstrakcji danych**: city (miasto), district (dzielnica), real_cost, expat_friendly, missing_info, image_analysis

Model jest skonfigurowany z `responseMimeType: 'application/json'` co wymusza odpowiedź w czystym JSON-ie.

---

## 5. Architektura i Wdrożenie

### Architektura aplikacji

```
                    ┌──────────────┐
                    │   Vercel     │
                    │  (Hosting)   │
                    └──────┬───────┘
                           │
              ┌────────────┴────────────┐
              │                         │
      ┌───────▼────────┐    ┌──────────▼──────────┐
      │  Static Pages  │    │  Serverless Function │
      │  (SSG/SSR)     │    │  /api/analyze        │
      │                │    │                      │
      │  /             │    │  POST handler        │
      │  /detector     │    │  Google Gemini SDK   │
      │  /verifier     │    │                      │
      └────────────────┘    └──────────┬───────────┘
                                       │
                            ┌──────────▼──────────┐
                            │  Google Gemini API   │
                            │  gemini-3.5-flash    │
                            └─────────────────────┘
```

- **Frontend**: Strony statyczne (SSG) renderowane przez Next.js App Router. Komponenty klienckie (`'use client'`) obsługują interakcję użytkownika, stan formularza i dynamiczne wyniki.
- **Backend**: Serverless API Route (`/api/analyze`) obsługiwany przez Next.js jako funkcja serwerowa na Vercel. Brak tradycyjnego serwera — funkcja uruchamiana jest on-demand przy każdym żądaniu.
- **AI**: Google Gemini API (model `gemini-3.5-flash`) wywoływany z serwera — klucz API (`GEMINI_API_KEY`) przechowywany w zmiennych środowiskowych, nigdy nieeksponowany do klienta.
- **Mapy**: React Leaflet + OpenStreetMap (darmowe, bez kluczy API). Geokodowanie przez Nominatim API.
- **Wdrożenie**: Aplikacja wdrożona na **Vercel** jako serverless web app. Każdy push do repozytorium Git uruchamia automatyczny build i deployment.

### Struktura plików

```
asystent-najemcy/
├── .env                          # GEMINI_API_KEY
├── next.config.js                # Konfiguracja Next.js
├── package.json                  # Zależności i skrypty
├── tsconfig.json                 # Konfiguracja TypeScript
└── app/
    ├── layout.tsx                # Root layout (HTML, fonty, LanguageProvider, Leaflet CSS)
    ├── page.tsx                  # Landing Page (/)
    ├── globals.css               # Wszystkie style CSS (deep blue palette, glassmorphism)
    ├── api/
    │   └── analyze/
    │       └── route.ts          # POST /api/analyze — wywołanie Gemini AI
    ├── components/
    │   ├── Header.tsx            # Nagłówek z logo i przełącznikiem języka
    │   └── LocationMap.tsx       # Mapa Leaflet z geokodowaniem Nominatim
    ├── detector/
    │   └── page.tsx              # Moduł 1: Detektor Scamu (/detector)
    ├── i18n/
    │   ├── LanguageContext.tsx    # React Context do zarządzania językiem
    │   └── translations.ts       # Słownik tłumaczeń PL/EN (150+ kluczy)
    └── verifier/
        └── page.tsx              # Moduł 2: Placeholder "Coming Soon" (/verifier)
```

---

## 6. Do Zrobienia (To-Do)

### 🔜 Moduł 2: Weryfikator Prawny Umów (`/verifier`)
- [ ] Upload pliku PDF z umową najmu
- [ ] Ekstrakcja tekstu z PDF (biblioteka np. `pdf-parse` lub `pdfjs-dist`)
- [ ] Prompt AI do analizy prawnej umowy:
  - Wykrywanie klauzul abuzywnych
  - Sprawdzanie brakujących zapisów wymaganych przez polskie prawo
  - Ocena zgodności z Ustawą o ochronie praw lokatorów
  - Weryfikacja warunków wypowiedzenia, kaucji, napraw
- [ ] Renderowanie wyników z podziałem na sekcje (klauzule OK / problematyczne / brakujące)
- [ ] Lokalizacja interfejsu weryfikatora (PL/EN)

### 🔧 Ulepszenia techniczne
- [ ] Dodanie testów jednostkowych (Jest / Vitest)
- [ ] Dodanie testów E2E (Playwright / Cypress)
- [ ] Walidacja schematu odpowiedzi AI (Zod)
- [ ] Rate limiting na endpoint `/api/analyze`
- [ ] Cachowanie wyników analizy
- [ ] PWA support (Service Worker, manifest.json)
- [ ] Ciemny/jasny motyw (dark/light mode toggle)

### 📊 Funkcje dodatkowe
- [ ] Historia analiz (localStorage lub baza danych)
- [ ] Eksport raportu analizy do PDF
- [ ] Porównanie ogłoszeń z cenami rynkowymi
- [ ] Integracja z portalami ogłoszeniowymi (OLX, Otodom) via scraping/API

