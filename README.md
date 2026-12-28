# NailMuse

**[Open NailMuse op GitHub Pages](https://do525.github.io/nagels/)**

Een Nederlandstalige webapp voor het samenstellen en passen van een manicure. Alle lettertypen, de voorbeeldhand en de herkenningssoftware staan bij de app.

## Online gebruik

Iedereen met de openbare link kan ontwerpen passen. Camera en foto's in de studio worden in de browser verwerkt. Voor beheer kies je **Voor salons → Inloggen met ChatGPT**. Voer bij de eerste aanmelding je salonnaam in. Daarna kun je je kleuren beheren en een link of code delen met klanten. Klanten hoeven geen account te maken.

De studio draait op GitHub Pages. **Voor salons** opent het beheer in een apart tabblad via Sites. De salonaccounts en kleuren blijven daar bewaard. **Link kopiëren** maakt een link naar de studio op GitHub Pages met de saloncode. Lokale accounts en kleuren staan alleen op je eigen computer. Wil je bestaande lokale kleuren ook online gebruiken, dan kun je ze invoeren of importeren.

## [Nagelblog](https://do525.github.io/nagels/#blog)

Iedereen mag lezen, links kopiëren en gedeelde sets proberen. Plaatsen, melden en je berichten beheren kan alleen met een ingelogd account. Online gebruik je je ChatGPT-account. Je hoeft geen salon aan te maken.

1. Kies **Blog → Deel je nagels**. Vanuit GitHub Pages ga je naar de accountpagina van NailMuse. Log daar zo nodig in met ChatGPT. Je kunt je huidige set, een bewaarde set of **Alleen een foto** kiezen. Vanuit **Mijn sets** kun je ook direct op het deelicoon van een set tikken.
2. Controleer het voorbeeld. Een set deelt de beide handen, met vorm, lengte en kleur per vinger. Je camera en de pasfoto uit de studio blijven privé. Kies voor de blog apart een eigen foto zonder gezichten of privégegevens. De app maakt hiervan een verkleinde kopie zonder de oorspronkelijke fotogegevens.
3. Kies een openbare naam of bijnaam en voeg eventueel een tekst toe. Je e-mailadres blijft privé. Bevestig dat iedereen je bericht mag zien en tik op **Openbaar plaatsen**.
4. Open een bericht om de link te kopiëren of het bericht te melden. Met **Probeer set** pas je een kopie in je eigen studio aan. Na meldingen van drie verschillende accounts verdwijnt een bericht uit het openbare overzicht.
5. Gebruik **Mijn berichten** om je bericht en bijbehorende foto te verwijderen. Log op een ander apparaat met hetzelfde account in om daar je berichten te beheren.

## Starten op deze computer

Dubbelklik op **Start NailMuse.cmd**. De app opent op [http://127.0.0.1:4173](http://127.0.0.1:4173). De starter gebruikt de Node-installatie van Codex of een geïnstalleerde Node.js 24. Het venster van de browser mag je gewoon sluiten. Het lokale serverproces blijft op de achtergrond draaien tot de computer uitgaat.

Voor handmatig starten in een terminal met Node.js 24 gebruik je `node server.mjs` in deze map. Stop dan met Ctrl+C. Er zijn geen npm-pakketten nodig om de app te gebruiken.

## Een set ontwerpen

Kies **Complete sets** voor 1.000 kant-en-klare combinaties. De eerste 40 sets zijn individueel samengesteld. De overige 960 combineren 30 thema's met 32 kleurenpaletten en variëren ook in patroon, afwerking en vingerindeling. Zoek op naam, kleur, stijl of nummer, bijvoorbeeld `roze glitter` of `#850`. Via de paginakeuze onderaan kun je direct naar een andere pagina springen.

Open **Complete sets → Kleur** en kies uit 15 kleurgroepen. Met **Roze** én **Goud** vind je sets die beide lakkleuren bevatten. Je kunt ook een afwerking kiezen of binnen je favorieten zoeken. Tik op **Toon … sets** om de resultaten te bekijken. **Alle kleuren** wist alleen de kleurkeuze. **Wis filters** zet de hele collectie terug.

Tik op een voorbeeld om alle tien nagels in één keer aan te passen. Met **Linkerhand** of **Rechterhand** beperk je de wijziging tot de hand in beeld. Via **Ontwerpen** kun je daarna per vinger verder werken. Het hartje bewaart een combinatie bij je favorieten. Met de knop voor ongedaan maken herstel je je vorige set.

Wil je juist één stijl op alle tien de nagels? Kies de nagel, open het menu boven de hand en kies **Deze nagel op alle tien**.

### Nagelvorm kiezen

Kies een vinger en tik onder **Nagelvorm** op een voorbeeld. Je kunt kiezen uit rond, ovaal, amandel, vierkant, squoval, ballerina (coffin), stiletto en lipstick. **Alle** selecteert de vijf nagels van de huidige hand. Met **Op alle tien** kopieer je alleen de gekozen vorm naar beide handen. De kleuren en ontwerpen van elke nagel blijven behouden.

De vorm blijft ook staan als je een andere kleur, een ontwerp of een complete set kiest. Je ziet de vormen op het model, in de camera en op een eigen foto. Een langere vorm steekt verder uit vanaf de vingertop. Bij een eigen foto kun je de plaatsing bijstellen. **Set opslaan** bewaart de vormen per vinger en de download vermeldt elke vorm bij de juiste nagel. Eerder bewaarde sets gebruiken de oorspronkelijke ovale vorm.

### Nagellengte kiezen

Onder **Nagelvorm** kies je **Kort**, **Medium**, **Lang** of **Extra lang**. Tik eerst op een vinger of kies **Alle** voor de zichtbare hand. Met **Op alle tien** naast **Nagellengte** geef je beide handen dezelfde lengte. De vorm, kleur en versiering van elke nagel blijven staan.

De lengtes zijn verhoudingen tot het nagelbed. Een precieze maat in millimeters spreek je af met je stylist. Eerdere sets openen op **Medium**, de oorspronkelijke lengte voor elke vorm. De lengte blijft behouden bij een ander ontwerp of een set uit een foto. De download vermeldt de lengte per nagel. Bij een eigen foto kun je de pasvorm vooraf bijstellen met de schuif **Nagelbed**. Een lange eigen nagel kan bij een korter ontwerp nog zichtbaar zijn.

### Per nagel werken

De studio opent met **Rozenhout**, een zachte lak met een takje duinbloemen op de ringvingers. Als je al bezig was, blijft jouw ontwerp staan. Via **Linkerhand** of **Rechterhand** boven het voorbeeld kun je met **Probeer de set Rozenhout** beide handen in die stijl bekijken. Je nagelvormen blijven behouden. Met de pijl terug krijg je je eigen ontwerp weer te zien.

Bij **Ontwerpen** geeft **Verras me** de huidige hand een nieuwe tint met één accentnagel. De twaalf nieuwe tinten en de oorspronkelijke zestig vind je onder **Alle kleuren**. Bij **Complete sets** kiest **Verras me** uit de sets die bij je filters passen.

1. Kies linksboven de linker- of rechterhand. Tik op een nagel op de hand of op de naam van een vinger. Met **Alle** pas je de vijf nagels van de huidige hand tegelijk aan.
2. Kies een ontwerp. Er zijn 1.180 varianten op basis van patronen, plaatsingen en afwerkingen. Gebruik de categorieën, de zoekknop, het filter en de paginaknoppen onderaan. Met het hartje bewaar je een ontwerp.
3. Kies een kleur. Een zelfgekozen kleur blijft op die nagel actief als je een ander patroon kiest. Gebruik **Alle kleuren → Originele ontwerpkleur gebruiken** om de standaardkleur van elk ontwerp terug te zetten. Bij sommige patronen verandert alleen de tip of het detail.
4. Via het menu boven de hand kun je de vijf ontwerpen naar de andere hand kopiëren. Met de twee pijlen maak je wijzigingen ongedaan of voer je ze opnieuw uit.
5. Kies **Set opslaan** voor beide handen. Met **Download** krijg je een PNG met het voorbeeldmodel en per nagel het ontwerp, de kleurcode en eventueel het salonnummer. Laat die afbeelding aan je stylist zien.

## Een set uit een foto maken

1. Kies **Set uit foto** onder het voorbeeld en open een foto van een manicure of een andere afbeelding. Gebruik voor nagelherkenning bij voorkeur één hand met de vijf nagels zichtbaar en de vingers iets uit elkaar.
2. De app maakt automatisch drie voorbeelden. **Fotomatch** schat de kleuren per vinger en eenvoudige details zoals French tips of glitter. Bij een afbeelding zonder herkenbare hand maakt **Kleurenmix** een set op basis van het kleurenpalet. Met **French** en **Nail art** vergelijk je andere stijlen in dezelfde kleuren.
3. Kies **Set gebruiken** om de set op beide handen te zetten. Vink **Beide handen** uit om alleen de huidige hand te veranderen. De nagelvorm per vinger blijft behouden. Je kunt je keuze ongedaan maken en daarna elke nagel aanpassen of de set opslaan.

Bij **Foto** of **Camera → Vastleggen** staat het automatische voorstel onder de foto bij **Bekijk set**. De analyse gebruikt de oorspronkelijke foto. Belichting, huid, achtergrond en kleine patronen kunnen de herkenning beïnvloeden. Het resultaat is een bewerkbare benadering. De afbeelding blijft op je apparaat en wordt niet in de set opgeslagen.

## Je eigen hand passen

- Kies **Camera** en geef je browser toestemming. Toon de bovenkant van één hand tegelijk. Kies in de app zelf de linker- of rechterset. Houd de vingers iets uit elkaar, met alle vingertoppen in beeld en bij rustig, gelijkmatig licht. Gebruik een achtergrond die afsteekt tegen je huid.
- **Vastleggen** zet het beeld stil. Je kunt ook **Foto** kiezen om een bestaande foto te openen. Sleep een nagel op zijn plek en stel de breedte, lengte en hoek bij. Via **Model** keer je terug naar het voorbeeld.
- Herkenning schat de positie en grootte van de nagels. Bij schuin gehouden vingers, weinig licht, lange kunstnagels of een gedraaide duim kan correctie nodig zijn. Schermkleuren en glanseffecten benaderen de echte lak.
- De beelden worden op dit apparaat verwerkt. De app stuurt ze niet naar de server. Het opslaan en downloaden van een set gebruikt het voorbeeldmodel.

## Voor salons

1. Meld je online aan via **Voor salons → Inloggen met ChatGPT**. Gebruik je de lokale versie via de Windows-starter, kies dan **Voor salons → Account maken** en vul salonnaam, e-mailadres en een wachtwoord van minimaal tien tekens in. De lokale versie heeft geen herstelmail.
2. Gebruik **Kleur toevoegen** voor één lak. Je kunt de kleur visueel kiezen of een hexcode gebruiken. Noteer eventueel merk en productnummer. Tik op een bestaande kleur om deze te wijzigen.
3. Gebruik **Importeren** voor meerdere kleuren. Plak maximaal 5.000 regels per keer uit een spreadsheet zonder kopregel. Scheid de velden met tabs, komma's of puntkomma's. Bij dezelfde naam én hetzelfde nummer wordt de kleur bijgewerkt.

```text
Rose Velvet, #892341, RV 12
Lilac, #B89AD9, L 34
```

4. Via **Alle kleuren → Van salon** kun je de saloncode of link invoeren. Iedereen met de code ziet de salonnaam en de kleurenkaart. Voor wijzigen is inloggen vereist.

## Opslag en bereik

Ontwerpen, favorieten en opgeslagen sets staan per webadres in de huidige browser. Sets die je eerder via Sites hebt opgeslagen, vind je terug op het oude adres in diezelfde browser. Het wissen van sitegegevens verwijdert deze gegevens. Download belangrijke sets als afbeelding. Lokale salonaccounts en kleuren staan in de SQLite-database in de map `data`. De lokale server bewaart wachtwoorden als scrypt-hashes met een eigen salt per account. Lokale sessies verlopen na veertien dagen.

De Windows-starter bindt alleen aan dit apparaat. Deel met klanten de link die de online versie aanmaakt. Een adres met 127.0.0.1 werkt alleen op je eigen computer.

## Publicatie

Bij een push naar `main` voert [GitHub Actions](.github/workflows/pages.yml) de tests uit en publiceert alleen de map `public` op GitHub Pages. Kies bij **Settings → Pages → Source** voor **GitHub Actions**. Vanuit GitHub Pages gebruikt NailMuse de openbare kleurenkaarten en de blog via Sites, zonder saloncookies.

Salonbeheer gebruikt `cloud/worker.mjs` met de door Sites gecontroleerde gebruikersidentiteit en de D1-binding `DB`. De tabellen staan in `drizzle`. Gebruik de Worker alleen achter de aanmeldingsdienst van Sites. De lokale Node-server draait zelfstandig met eigen accounts.

De openbare blog gebruikt dezelfde Worker. D1 koppelt berichten en meldingen aan de door Sites gecontroleerde account-ID. De browser geeft bij het inloggen alleen de gekozen set tijdelijk door via het URL-fragment en sessieopslag. Een foto kies je na het inloggen. Foto’s staan in R2 en zijn via de Worker opvraagbaar zolang het bericht openbaar is. Bij lokaal gebruik staan berichten en foto's in de lokale SQLite-database, los van de openbare blog. Lokaal maak je een account aan met een naam, e-mailadres en wachtwoord of gebruik je je bestaande lokale account.

Publiceer wijzigingen aan het salonbeheer of de blog ook vanuit de bijbehorende Sites-projectmap met het projectmanifest in `.openai/hosting.json`, de bindingen `"d1": "DB"` en `"r2": "BUCKET"` en zonder het veld `static`. Bouw met `node cloud/build.mjs` en publiceer de bijbehorende bronversie en build via Sites.

## Tests en bronnen

- Met `node --test tests/*.test.mjs` test je de catalogus, lokale registratie en login, accountisolatie, import van 5.000 kleuren en de publieke kleurenkaart in een tijdelijke database.
- `node tests/browser.cjs` gebruikt Playwright en Chrome, apart nodig voor deze test. De test controleert de weergave, bediening, PNG-download, salonworkflow, fotoherkenning en een gesimuleerde camerastream. De test maakt schermafbeeldingen onder `tests/output`.
- `node tests/blog.cjs` controleert de blog met aparte browsersessies in Playwright en Chrome, inclusief inloggen, accountisolatie en de overdracht van een gekozen set. De test simuleert het online inlogproces en publiceert geen berichten op de echte blog.
- De [voorbeeldhand](public/assets/hand.png) is gemaakt met de ingebouwde imagegen-tool. De [beeldprompt](docs/beeld.md) is bijgevoegd.
- De contouren zijn in de app getekend met de vormgidsen van [OPI](https://www.opi.com/blog/nail-care/how-to-find-the-best-nail-shape-for-your-hands) en [essie](https://www.essie.com/inspiration/nail-shapes) als referentie.
- DM Sans en Bodoni Moda zijn lokale WOFF2-lettertypen van Fontsource. De licentiebestanden staan in `public/assets`.
- De app gebruikt MediaPipe Tasks Vision 0.10.22-rc.20250304 en het Hand Landmarker-model float16 v1. De JavaScript-bundel, WebAssembly-bestanden, het model en de MediaPipe-licentie staan in `public/assets`.
