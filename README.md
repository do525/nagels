# NailMuse

Een Nederlandstalige webapp voor het samenstellen en passen van een manicure. Alle lettertypen, de voorbeeldhand en de herkenningssoftware staan bij de app.

## Starten op deze computer

Dubbelklik op **Start NailMuse.cmd**. De app opent op [http://127.0.0.1:4173](http://127.0.0.1:4173). De starter gebruikt de Node-installatie van Codex of een geïnstalleerde Node.js 24. Het venster van de browser mag je gewoon sluiten. Het lokale serverproces blijft op de achtergrond draaien tot de computer uitgaat.

Voor handmatig starten in een terminal met Node.js 24 gebruik je `node server.mjs` in deze map. Stop dan met Ctrl+C. Er zijn geen npm-pakketten nodig om de app te gebruiken.

## Een set ontwerpen

1. Kies linksboven de linker- of rechterhand. Tik op een nagel op de hand of op de naam van een vinger. Met **Alle** pas je de vijf nagels van de huidige hand tegelijk aan.
2. Kies een ontwerp. Er zijn 1.175 varianten op basis van patronen, plaatsingen en afwerkingen. Gebruik de categorieën, de zoekknop, het filter en de paginaknoppen onderaan. Met het hartje bewaar je een ontwerp.
3. Kies een kleur. Een zelfgekozen kleur blijft op die nagel actief als je een ander patroon kiest. Gebruik **Alle kleuren → Originele ontwerpkleur gebruiken** om de standaardkleur van elk ontwerp terug te zetten. Bij sommige patronen verandert alleen de tip of het detail.
4. Via het menu boven de hand kun je de vijf ontwerpen naar de andere hand kopiëren. Met de twee pijlen maak je wijzigingen ongedaan of voer je ze opnieuw uit.
5. Kies **Set opslaan** voor beide handen. Met **Download** krijg je een PNG met het voorbeeldmodel en per nagel het ontwerp, de kleurcode en eventueel het salonnummer. Laat die afbeelding aan je stylist zien.

## Je eigen hand passen

- Kies **Camera** en geef je browser toestemming. Toon de bovenkant van één hand tegelijk. Kies in de app zelf de linker- of rechterset. Houd de vingers iets uit elkaar, met alle vingertoppen in beeld en bij rustig, gelijkmatig licht. Gebruik een achtergrond die afsteekt tegen je huid.
- **Vastleggen** zet het beeld stil. Je kunt ook **Foto** kiezen om een bestaande foto te openen. Sleep een nagel op zijn plek en stel de breedte, lengte en hoek bij. Via **Model** keer je terug naar het voorbeeld.
- Herkenning schat de positie en grootte van de nagels. Bij schuin gehouden vingers, weinig licht, lange kunstnagels of een gedraaide duim kan correctie nodig zijn. Schermkleuren en glanseffecten benaderen de echte lak.
- De beelden worden op dit apparaat verwerkt. De app stuurt ze niet naar de server. Het opslaan en downloaden van een set gebruikt het voorbeeldmodel.

## Voor salons

1. Open **Voor salons → Account maken** en vul salonnaam, e-mailadres en een wachtwoord van minimaal tien tekens in. Bewaar het wachtwoord goed. Deze lokale versie heeft geen herstelmail.
2. Gebruik **Kleur toevoegen** voor één lak. Je kunt de kleur visueel kiezen of een hexcode gebruiken. Noteer eventueel merk en productnummer. Tik op een bestaande kleur om deze te wijzigen.
3. Gebruik **Importeren** voor meerdere kleuren. Plak maximaal 5.000 regels per keer uit een spreadsheet zonder kopregel. Scheid de velden met tabs, komma's of puntkomma's. Bij dezelfde naam én hetzelfde nummer wordt de kleur bijgewerkt.

```text
Rose Velvet, #892341, RV 12
Lilac, #B89AD9, L 34
```

4. Via **Alle kleuren → Van salon** kun je de saloncode of link invoeren. Iedereen met de code ziet de salonnaam en de kleurenkaart. Voor wijzigen is inloggen vereist.

## Opslag en bereik

Ontwerpen, favorieten en opgeslagen sets staan in de huidige browser. Het wissen van sitegegevens verwijdert deze gegevens. Download belangrijke sets als afbeelding. Salonaccounts en kleuren staan in de SQLite-database in de map `data`. De server bewaart wachtwoorden als scrypt-hashes met een eigen salt per account. Sessies verlopen na veertien dagen.

De starter bindt alleen aan dit apparaat. Een salonlink met 127.0.0.1 werkt hier op de computer. Voor gebruik op telefoons of bij klanten thuis is een online installatie nodig met een eigen HTTPS-adres en blijvende databaseopslag. De server ondersteunt `HOST`, `PORT`, `NAIL_DB` en `SECURE_COOKIE=1` voor een HTTPS-installatie. Geef een eventuele reverse proxy de originele Host-header door. Er is geen externe publicatie uitgevoerd.

## Tests en bronnen

- Met `node --test tests/salon.test.mjs` test je de catalogus, registratie, login, accountisolatie, kleurbeheer en de publieke kleurenkaart in een tijdelijke database.
- `node tests/browser.cjs` gebruikt Playwright en Chrome, apart nodig voor deze test. De test controleert de weergave, bediening, PNG-download, salonworkflow, fotoherkenning en een gesimuleerde camerastream. De test maakt schermafbeeldingen onder `tests/output`.
- De [voorbeeldhand](public/assets/hand.png) is gemaakt met de ingebouwde imagegen-tool. De [beeldprompt](docs/beeld.md) is bijgevoegd.
- DM Sans en Bodoni Moda zijn lokale WOFF2-lettertypen van Fontsource. De licentiebestanden staan in `public/assets`.
- De app gebruikt MediaPipe Tasks Vision 0.10.22-rc.20250304 en het Hand Landmarker-model float16 v1. De JavaScript-bundel, WebAssembly-bestanden, het model en de MediaPipe-licentie staan in `public/assets`.
