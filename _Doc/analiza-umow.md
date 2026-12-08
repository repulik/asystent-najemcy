# Analiza umów najmu

## Uruchomienie

Zainstaluj zależności poleceniem `npm ci`, uruchom `npm run dev` i otwórz `http://localhost:3000/verifier`. Do sprawdzenia wersji produkcyjnej użyj `npm run build` i `npm start`. Wstępny przegląd działa bez klucza. Funkcja „Wyślij odczytany tekst do Gemini” wymaga zmiennej serwerowej `GEMINI_API_KEY` w lokalnym pliku `.env.local`.

## Przepływ danych

PDF.js odczytuje wszystkie strony w przeglądarce do limitu 60 stron i 100 000 znaków. Strony bez tekstu są oznaczone jako wymagające OCR. Przegląd wstępny wyszukuje zapisy w czterech grupach tematycznych. Gdy pojawia się szeroki obowiązek przy zwrocie lokalu, aplikacja sprawdza dodatkowo zapisy o kaucji i załącznikach na innych stronach.

Po wybraniu analizy w Gemini aplikacja przesyła odczytany tekst z numerami stron. Serwer dobiera z lokalnej bazy fragmenty i opisy przepisów na podstawie tematów i kontekstu umowy, przekazuje je do modelu i sprawdza otrzymane cytaty oraz identyfikatory źródeł. Baza zawiera wybrane pozycje z Kodeksu cywilnego i ustawy o ochronie praw lokatorów. Trafność interpretacji oraz zastosowanie przepisów wymagają odrębnej oceny.

## Weryfikacja dwóch umów syntetycznych

| Scenariusz we wbudowanym przykładzie | Oczekiwany wynik | Wynik w Chrome |
| --- | --- | --- |
| Remont całego lokalu na stronie 3, potrącenie z kaucji na stronie 2 | Priorytetowy zapis o remoncie, powiązana kaucja, źródła dotyczące zwrotu lokalu | Zgodny |
| Odpowiedzialność za udokumentowane uszkodzenia wykraczające poza zwykłe zużycie | Brak priorytetowego ostrzeżenia o szerokim obowiązku | Zgodny |

Raport generowany i walidację cytatów sprawdzono z symulowaną odpowiedzią Gemini. Serwer odrzucił raport z cytatem przypisanym do nieistniejącej strony. Test nie mierzył trafności rzeczywistej odpowiedzi modelu.
