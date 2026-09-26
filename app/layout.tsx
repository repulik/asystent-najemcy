import type { Metadata } from 'next'
import './globals.css'
import { LanguageProvider } from './i18n/LanguageContext'

export const metadata: Metadata = {
  title: 'Asystent Najemcy — Inteligentny asystent wynajmu',
  description: 'Wykorzystaj AI do analizy ogłoszeń wynajmu, wykrywania oszustw i weryfikacji umów. Bezpłatne narzędzie oparte na Gemini AI.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}
