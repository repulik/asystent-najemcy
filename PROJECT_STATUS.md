# Asystent Najemcy — status projektu

Stan na 8 grudnia 2026 r. · [Aplikacja na Vercel](https://asystent-najemcy.vercel.app/) · [Repozytorium](https://github.com/repulik/asystent-najemcy)

## Zakres pracy inżynierskiej

Projekt i implementacja systemu AI wspomagającego najemców w analizie ogłoszeń i umów najmu. Opis w APD przewiduje analizę tekstu i zdjęć ogłoszeń oraz analizę polskich umów PDF z wykorzystaniem bazy wiedzy opartej na Kodeksie cywilnym i ustawie o ochronie praw lokatorów. Obejmuje również RAG, architekturę klient–serwer, dokumentację i ewaluację na danych rzeczywistych po anonimizacji oraz syntetycznych. Opis APD określa funkcje i zakres oceny. Szczegóły interfejsu wynikają z projektu aplikacji.

## Moduł 1 — detektor ogłoszeń

- Formularz tekstu i opcjonalnych zdjęć, raport o ryzyku, brakujących informacjach i pytaniach do wynajmującego. Interfejs PL/EN oraz mapa Leaflet z geokodowaniem przez Nominatim.
- Serwer oblicza sumę rozpoznanego czynszu i opłat administracyjnych. Żądanie oparte na syntetycznym ogłoszeniu z kwotami 2500 zł i 500 zł w rzeczywistym teście Gemini zwróciło 3000 zł/mies., brak kwoty kaucji i ostrzeżenie o przelewie przed oględzinami. Wynik w Chrome po około 11,2 s.
- Limity zdjęć po stronie API, kompletna walidacja odpowiedzi i rozróżnianie błędów dostawcy wymagają dalszych prac. Wartości statystyk na stronie głównej mają charakter demonstracyjny. Wskaźnik pewności oceny pochodzi z modelu i nie został skalibrowany.

## Moduł 2 — analiza umów PDF

| Element strony | Stan prototypu |
| --- | --- |
| Wybór pliku i demonstracja | PDF z warstwą tekstową do 10 MB, 60 stron i 100 000 znaków po ekstrakcji. Dwa trzystronicowe przykłady syntetyczne. Aplikacja oznacza strony wymagające OCR. |
| Przegląd wstępny | Cztery obszary: czynsz, opłaty i kaucja, naprawy i zwrot lokalu, czas trwania i wypowiedzenie, dostęp do lokalu i załączniki. Przy szerokim obowiązku remontowym moduł sprawdza powiązane zapisy o kaucji i załącznikach. |
| Raport Gemini | Priorytet, objaśnienie dla najemcy, cytat z numerem strony, powiązane źródła i pytanie do wynajmującego. Wysyłka odczytanego tekstu dopiero po naciśnięciu przycisku. Przegląd lokalny jest dostępny niezależnie od odpowiedzi Gemini. |
| Baza wiedzy | [Katalog 11 pozycji](app/verifier/sources.ts) zawiera identyfikatory, numery artykułów, linki do ELI oraz cytaty lub streszczenia z dwóch aktów. Serwer dobiera pozycje według dopasowanych tematów i kontekstu umowy, przekazuje je do Gemini i weryfikuje identyfikatory źródeł oraz cytaty względem wskazanych stron. |

Instrukcja uruchomienia i testów znajduje się w [dokumentacji modułu](./_Doc/analiza-umow.md).

### Test rzeczywisty z Gemini — 8 grudnia 2026 r.

Test wykonano w Chrome na Vercel przy użyciu modelu gemini-3.5-flash i wbudowanego przykładu umowa-szeroki-remont.pdf z wersji fc22ca1. Po około 14,2 s raport zawierał cztery ustalenia. Model wskazał remont całego lokalu na stronie 3, powiązał go z potrąceniem z kaucji na stronie 2 i wyświetlił źródła z obu aktów. Omówił także wypowiedzenie, opłaty i dostęp do lokalu. Aplikacja zaakceptowała cytaty i numery stron. Przeciążenie ani limit dostawcy nie wystąpiły w tej próbie.

### Otwarte problemy i ograniczenia

- Raport połączył wejście do lokalu i protokół w jednym ustaleniu, ale jako podstawę wyświetlił tylko grupę przepisów o protokole i rozliczeniu. Art. 10 ustawy był dostępny w katalogu. Weryfikacja identyfikatora oraz cytatu potwierdza pochodzenie, a trafność prawną dopasowania trzeba ocenić osobno.
- Nieprawidłowy pojedynczy cytat lub numer strony powoduje odrzucenie całego raportu Gemini. W teście z symulacją potwierdzono odrzucenie cytatu przypisanego do nieistniejącej strony oraz dostępność przeglądu wstępnego.
- Zbiór przepisów obejmuje wybrane zagadnienia. Pozostaje sprawdzić pokrycie przypadków, trafność źródeł, stabilność Gemini, wielojęzyczność raportu oraz kompletność na realnych zanonimizowanych i syntetycznych dokumentach. Drugi przykład sprawdzono w przeglądzie wstępnym i z symulowanym Gemini. Wersja z OCR pozostaje poza obecnym zakresem.

## Architektura i dokumentacja

Next.js App Router, React, TypeScript i PDF.js. Zapytania do Gemini są wykonywane serwerowo przez /api/analyze oraz /api/lease. Klucz Gemini jest odczytywany z konfiguracji środowiska. W pracy należy udokumentować osobno przepływ analizy z Gemini oraz użycie narzędzi AI przy projektowaniu, implementacji i testowaniu. W rozdziale z wynikami oddzielić zachowanie zmierzone od oczekiwanych kryteriów testowych.
