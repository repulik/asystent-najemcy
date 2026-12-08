const civilCode = 'https://eli.gov.pl/api/acts/DU/2026/795/text/O/D20260795.pdf'
const tenantAct = 'https://eli.gov.pl/api/acts/DU/2023/725/text.html'

export const sources = {
  deposit: { title: 'Ustawa o ochronie praw lokatorów · art. 6 ust. 4', url: tenantAct + '#A6', excerpt: 'Kaucja podlega zwrotowi w ciągu miesiąca od dnia opróżnienia lokalu lub nabycia jego własności przez najemcę, po potrąceniu należności wynajmującego z tytułu najmu lokalu.', note: 'Przepis reguluje termin zwrotu kaucji i potrącenie należności z najmu.' },
  repairs: { title: 'Kodeks cywilny · art. 662 § 1–2', url: civilCode + '#page=70', excerpt: 'Drobne nakłady połączone ze zwykłym używaniem rzeczy obciążają najemcę.', note: 'Przepis rozróżnia obowiązek utrzymania rzeczy w stanie przydatnym do użytku i drobne nakłady obciążające najemcę.' },
  wear: { title: 'Kodeks cywilny · art. 675 § 1', url: civilCode + '#page=71', excerpt: 'najemca obowiązany jest zwrócić rzecz w stanie niepogorszonym; jednakże nie ponosi odpowiedzialności za zużycie rzeczy będące następstwem prawidłowego używania.', note: 'Przepis odróżnia pogorszenie stanu od zużycia wynikającego z prawidłowego używania.' },
  handover: { title: 'Ustawa o ochronie praw lokatorów · art. 6c, 6e i 6f', url: tenantAct + '#A6c', excerpt: 'W umowie najmu lokalu niewchodzącego w skład publicznego zasobu mieszkaniowego, strony mogą ustalić odmiennie prawa i obowiązki wymienione w art. 6a-6e.', note: 'Przepisy dotyczą protokołu, odnowienia i rozliczenia przy zwrocie. W najmie poza publicznym zasobem strony mogą odmiennie uregulować obowiązki wskazane w art. 6a–6e.' },
  rent: { title: 'Ustawa o ochronie praw lokatorów · art. 8a', url: tenantAct + '#A8a', note: 'Przepis określa zasady zmiany czynszu lub innych opłat za używanie lokalu. Najem okazjonalny i instytucjonalny mają przepisy szczególne.' },
  notice: { title: 'Kodeks cywilny · art. 673 § 3', url: civilCode + '#page=71', excerpt: 'Jeżeli czas trwania najmu jest oznaczony, zarówno wynajmujący, jak i najemca mogą wypowiedzieć najem w wypadkach określonych w umowie.', note: 'Przy najmie na czas oznaczony strony mogą wypowiedzieć najem w przypadkach określonych w umowie. Należy uwzględnić także przepisy szczególne.' },
  ownerNotice: { title: 'Ustawa o ochronie praw lokatorów · art. 11', url: tenantAct + '#A11', note: 'Przepis określa warunki wypowiedzenia przez właściciela, w tym podstawy i formę wypowiedzenia w objętych nim przypadkach.' },
  access: { title: 'Ustawa o ochronie praw lokatorów · art. 10', url: tenantAct + '#A10', note: 'Przepis odróżnia dostęp w razie awarii od udostępnienia lokalu po ustaleniu terminu, np. w celu przeglądu.' },
  unfair: { title: 'Kodeks cywilny · art. 385¹ § 1', url: civilCode + '#page=38', note: 'Ocena dotyczy nieuzgodnionych indywidualnie postanowień umowy z konsumentem. Przepis określa kryteria i wyjątek dotyczący jednoznacznie sformułowanych głównych świadczeń.' },
  occasional: { title: 'Ustawa o ochronie praw lokatorów · art. 19a–19e', url: tenantAct + '#A19a', note: 'Najem okazjonalny ma odrębne przepisy m.in. o załącznikach, kaucji, podwyżkach i zakończeniu najmu.' },
  institutional: { title: 'Ustawa o ochronie praw lokatorów · art. 19f–19j', url: tenantAct + '#A19f', note: 'Najem instytucjonalny ma odrębne przepisy m.in. o kaucji, opłatach i zakończeniu najmu.' },
} as const

export type SourceId = keyof typeof sources
