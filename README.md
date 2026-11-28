# BJ Doradca: PWA do blackjacka

Aplikacja działa offline na telefonie i nie potrzebuje frameworków ani serwera. Ma cztery zakładki:

- **Doradca**: strategia podstawowa (S17/H17, DAS, surrender) z opcjonalnymi odchyleniami Illustrious 18 i Fab 4.
- **Liczenie**: Hi-Lo z running count, true count i sugestią stawki.
- **Trening**: quiz strategii ze statystykami błędów oraz trening liczenia.
- **Ustawienia**: zasady stołu, jednostka stawki i spread. Zapisują się w telefonie (localStorage).

## Struktura

```
index.html              strona i wszystkie zakładki
manifest.webmanifest    dane do instalacji na ekranie głównym
sw.js                   service worker (tryb offline)
css/style.css
js/strategy.js          tabele strategii (dane), S17 i H17
js/deviations.js        Illustrious 18 + Fab 4 (dane)
js/engine.js            logika Doradcy
js/counting.js          logika Hi-Lo
js/storage.js           localStorage w try/catch
js/ui-*.js, js/app.js   interfejs
icons/                  ikony aplikacji
tests/                  testy (node tests/run.js)
```

## Testy

Potrzebny jest Node.js w wersji 14 lub nowszej. Testy nie mają żadnych zależności.

```
node tests/run.js
```

To samo robi `npm test`.

## Uruchomienie lokalnie

Service worker nie działa z `file://`, dlatego aplikację trzeba otworzyć przez prosty serwer. W folderze projektu uruchom jedno z poniższych:

```
python3 -m http.server 8000
# albo
npx serve .
```

Potem wejdź na **http://localhost:8000** w przeglądarce na komputerze.

Żeby podejrzeć aplikację na telefonie w tej samej sieci Wi-Fi, wejdź na `http://<IP-komputera>:8000`. IP sprawdzisz na Macu poleceniem `ipconfig getifaddr en0`, a na Windowsie poleceniem `ipconfig`. Tryb offline i instalacja wymagają jednak HTTPS, więc działają dopiero z GitHub Pages (patrz niżej).

## Publikacja za darmo na GitHub Pages

Do tej metody nie potrzebujesz gita ani terminala.

1. Załóż konto na https://github.com, jeśli jeszcze go nie masz.
2. Kliknij **+ → New repository**.
   - Nazwa: `blackjack-pwa`
   - Widoczność: **Public** (Pages za darmo działa dla repozytoriów publicznych)
   - Kliknij **Create repository**.
3. Na stronie pustego repozytorium kliknij **uploading an existing file**.
   Przeciągnij **zawartość** folderu `blackjack-pwa`, czyli `index.html`, `sw.js`, `manifest.webmanifest` oraz foldery `css`, `js`, `icons` i `tests`. Nie przeciągaj samego folderu. Na końcu kliknij **Commit changes**.
4. Wejdź w **Settings → Pages**.
   - Source: **Deploy from a branch**
   - Branch: **main**, folder **/ (root)**, potem **Save**
5. Po około 1–2 minutach na górze tej strony pojawi się adres w rodzaju
   **https://TWOJ-LOGIN.github.io/blackjack-pwa/**

Jeśli wolisz git:

```
cd blackjack-pwa
git init && git add . && git commit -m "BJ Doradca"
git branch -M main
git remote add origin https://github.com/TWOJ-LOGIN/blackjack-pwa.git
git push -u origin main
```

Następnie włącz Pages tak jak w kroku 4.

## Dodanie do ekranu głównego

**iPhone (Safari):**

1. Otwórz adres z GitHub Pages w **Safari**. Inne przeglądarki na iOS mogą nie mieć tej opcji.
2. Stuknij **Udostępnij** (kwadrat ze strzałką).
3. Wybierz **Do ekranu początkowego**, a potem **Dodaj**.

**Android (Chrome):**

1. Otwórz adres w Chrome.
2. Menu **⋮** → **Zainstaluj aplikację** (albo **Dodaj do ekranu głównego**).

Po pierwszym otwarciu aplikacja zapisuje swoje pliki w telefonie i od tego momentu działa w trybie samolotowym.

## Aktualizacja aplikacji

Po zmianie dowolnego pliku podbij wersję w `sw.js`, np. z `bj-pwa-v1` na `bj-pwa-v2`, i wgraj pliki ponownie. Telefon pobierze nową wersję przy następnym uruchomieniu z dostępem do internetu. Czasem trzeba zamknąć i otworzyć aplikację dwa razy.

## Założenia

- Strategia podstawowa jest wielotaliowa (4–8 talii) i jest używana też przy 1 i 2 taliach. Liczba talii wpływa na liczenie (talie do końca i true count).
- True count = running count / talie do końca, zaokrąglony w dół (−0,5 daje −1). Talie do końca są zaokrąglane do pół talii, minimum 0,5.
- Stawka przy spreadzie 1–8 wynosi: TC ≤ 1 → 1 j., TC 2 → 2 j., TC 3 → 4 j., TC 4 → 6 j., TC 5+ → 8 j. Inny spread skaluje te wartości proporcjonalnie.
- Po rozdzieleniu Doradca pokazuje osobne zakładki „Ręka 1”, „Ręka 2”… (do 4 rąk). Karty wpisujesz dla każdej ręki po kolei. Po rozdzieleniu asów zakładamy jedną kartę na asa.
- Odchylenia wymagają włączenia w Ustawieniach. Doradca bierze wtedy true count z zakładki Liczenie.
