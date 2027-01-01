# ManiMiro by Studio Thuddo

**[Open ManiMiro op GitHub Pages](https://do525.github.io/nagels/)**

Een Nederlandstalige webapp voor het samenstellen en passen van een manicure. Alle lettertypen, de voorbeeldhand en de herkenningssoftware staan bij de app.

## Online gebruik

Iedereen met de openbare link kan ontwerpen passen. Camera en foto's in de studio worden in de browser verwerkt. Een account is nodig om te bloggen of je salon te beheren.

## [Een ManiMiro-account maken](https://do525.github.io/nagels/?account=nieuw)

1. Kies het persoonspictogram **Account → Account maken**. Kies een gebruikersnaam van 3 tot 24 tekens en een wachtwoord van minstens 12 tekens. Je hebt geen e-mailadres of ChatGPT-account nodig.
2. Bewaar je gebruikersnaam en de eenmalig getoonde herstelcode op een veilige plek. Bij **Wachtwoord vergeten?** kun je daarmee je wachtwoord vervangen. Alle eerdere sessies worden dan afgemeld en je krijgt een nieuwe code. Zonder wachtwoord én herstelcode is herstel niet mogelijk.
3. Je account geeft je toegang tot **Mijn berichten** en **Mijn salon**. Je kunt op een ander apparaat met dezelfde gegevens inloggen. Bewaarde ontwerpen en favorieten blijven in de browser waar je ze hebt opgeslagen.
4. Kies **Wachtwoord wijzigen** in je account, [Salonbeheer](https://do525.github.io/nagels/salon.html?beheer) of **Mijn afspraken**. Vul je huidige wachtwoord in en het nieuwe wachtwoord twee keer. Daarna moet je op elk apparaat opnieuw inloggen. Je herstelcode blijft geldig.
5. Kies **Uitloggen** bovenaan in Salonbeheer of Mijn afspraken. Je kunt op dit apparaat uitloggen of met **Overal uitloggen** alle sessies van dit ManiMiro-account beëindigen. Beide opties staan ook in **Account**. Sets en favorieten die in de browser staan, blijven daar na het uitloggen zichtbaar.
6. Via **Account → Account verwijderen** verwijder je na bevestiging met je wachtwoord je ManiMiro-account en eventuele kleurenkaart. Verwijder eerst je blogberichten via **Mijn berichten**.

Heb je eerder via ChatGPT een salon of berichten gemaakt? Gebruik dan **Inloggen met ChatGPT** bij de blog of het salonbeheer om die terug te vinden. Een nieuw ManiMiro-account staat daar los van. Bij een aanmelding via ChatGPT kun je op dit apparaat uitloggen bij de site. Je beheert je ChatGPT-wachtwoord en andere ChatGPT-sessies in ChatGPT zelf.

De studio draait op GitHub Pages. **Voor salons** opent het beheer in een apart tabblad via Sites. De salonaccounts en kleuren blijven daar bewaard. **Link kopiëren** maakt een link naar de studio op GitHub Pages met de saloncode. Lokale accounts en kleuren staan alleen op je eigen computer. Wil je bestaande lokale kleuren ook online gebruiken, dan kun je ze invoeren of importeren.

## [Nagelblog](https://do525.github.io/nagels/#blog)

Iedereen mag lezen, links kopiëren en gedeelde sets proberen. Plaatsen, melden en je berichten beheren kan alleen met een ingelogd account. Je hoeft geen salon aan te maken.

1. Kies **Menu → Nagelblog → Deel je nagels**. Vanuit GitHub Pages ga je naar de accountpagina van ManiMiro. Log daar zo nodig in of maak een account. Je kunt je huidige set, een bewaarde set of **Alleen een foto** kiezen. Vanuit **Mijn sets** kun je ook direct op het deelicoon van een set tikken.
2. Controleer het voorbeeld. Een set deelt de beide handen, met vorm, lengte en kleur per vinger. Je camera en de pasfoto uit de studio blijven privé. Kies voor de blog apart een eigen foto zonder gezichten of privégegevens. De app maakt hiervan een verkleinde kopie zonder de oorspronkelijke fotogegevens.
3. Kies een openbare naam of bijnaam en voeg eventueel een tekst toe. Je e-mailadres blijft privé. Bevestig dat iedereen je bericht mag zien en tik op **Openbaar plaatsen**.
4. Open een bericht om de link te kopiëren of het bericht te melden. Met **Probeer set** pas je een kopie in je eigen studio aan. Na meldingen van drie verschillende accounts verdwijnt een bericht uit het openbare overzicht.
5. Gebruik **Mijn berichten** om je bericht en bijbehorende foto te verwijderen. Log op een ander apparaat met hetzelfde account in om daar je berichten te beheren.

## Starten op deze computer

Dubbelklik op **Start ManiMiro.cmd**. De app opent op [http://127.0.0.1:4173](http://127.0.0.1:4173). De starter gebruikt de Node-installatie van Codex of een geïnstalleerde Node.js 24. Het venster van de browser mag je gewoon sluiten. Het lokale serverproces blijft op de achtergrond draaien tot de computer uitgaat.

Voor handmatig starten in een terminal met Node.js 24 gebruik je `node server.mjs` in deze map. Stop dan met Ctrl+C. Er zijn geen npm-pakketten nodig om de app te gebruiken.

## Een set ontwerpen

Tik op een nagel op de hand. **Vorm**, **Lengte** en **Kleur** staan naast elkaar. Tik op een optie om de keuzes te openen en nogmaals om ze te sluiten.

Zoek met het vergrootglas op de naam of de code uit de catalogus, bijvoorbeeld **N0006** bij Ontwerpen of **#850** bij Complete sets. De 1.180 oorspronkelijke N-nummers blijven vast. Nieuwe ontwerpen van de beheerder krijgen een X-nummer.

### Camera afstellen

Houd de rug van je hand in beeld en kies **Camera → Pasvorm**. Tik op je duim of pink en verschuif de lak met je vinger. Stel zo nodig de breedte, de lengte van het nagelbed en de hoek bij. **Klaar** sluit de instellingen. De aanpassing volgt de vinger en blijft per hand, camera en vinger in deze browser bewaard. **Herstel deze nagel** wist die aanpassing.

### Collectie en thema’s beheren

De beheerder kiest **Account → Collectie beheren**. Alleen de account-ID die op de server is ingesteld met `MANIMIRO_OWNER_ID` heeft toegang. Zonder die instelling heeft niemand beheertoegang. Bij het verwijderen van het account erft een nieuw account met dezelfde naam geen rechten.

- **Thema’s** bevat twintig combinaties. Ze staan eerst uit. Kies **Nu tonen**, **Datums kiezen** of voor terugkerende thema’s **Elk jaar automatisch**. Begin- en einddatum tellen mee, in de tijdzone Europe/Amsterdam. De testdatum en het passen van een voorbeeld zijn alleen voor jezelf. Bezoekers zien actieve thema’s bij de categorieën. Een geopende studio haalt wijzigingen binnen drie minuten opnieuw op.
- **Toevoegen** gebruikt de geselecteerde nagel of een nagel uit **Bewaard** in dezelfde browser op de accountsite. Kies een naam en eventueel een thema. Een concept is alleen te zien in het beheer. Ga naar **Collectie → Eigen nagels** om het te testen of terug te zetten.
- **Collectie** laat je zoeken op naam of nummer, testen, verwijderen en terugzetten. Verwijderen haalt het item uit de openbare lijst. Een bestaand ontwerp in een opgeslagen set blijft werken. Complete sets beheer je apart.

Bij **Ontwerpen** en **Complete sets** zie je maximaal 60 voorbeelden per pagina. Tik op het vergrootpictogram met de vier hoeken naast het filter voor **Groot overzicht**. Hier passen alle 60 voorbeelden tegelijk op het scherm. Tik op een voorbeeld om het toe te passen en terug te gaan naar de hand.

Kies **Complete sets** voor 1.023 kant-en-klare combinaties. De eerste 40 sets en de sets #1001 tot en met #1023 zijn individueel samengesteld. De overige 960 combineren 30 thema's met 32 kleurenpaletten en variëren ook in patroon, afwerking en vingerindeling. Zoek op naam, kleur, stijl of nummer, bijvoorbeeld `roze glitter` of `#850`. Via de paginakeuze onderaan kun je direct naar een andere pagina springen.

Open **Complete sets → Kleur** en kies uit 15 kleurgroepen. Met **Roze** én **Goud** vind je sets die beide lakkleuren bevatten. Je kunt ook een afwerking kiezen of binnen je favorieten zoeken. Tik op **Toon … sets** om de resultaten te bekijken. **Alle kleuren** wist alleen de kleurkeuze. **Wis filters** zet de hele collectie terug.

Tik op een voorbeeld om alle tien nagels in één keer aan te passen. Met **Linkerhand** of **Rechterhand** beperk je de wijziging tot de hand in beeld. Via **Ontwerpen** kun je daarna per vinger verder werken. Het hartje bewaart een combinatie bij je favorieten. Met de knop voor ongedaan maken herstel je je vorige set.

Wil je juist één stijl op alle tien de nagels? Kies de nagel, open het menu boven de hand en kies **Deze nagel op alle tien**.

### Patronen en complete sets

Met **Cat-eye**, **Jelly**, **Kant** en **Schildpad** filter je zowel losse nagels als sets. In het losse overzicht wisselen de motieven per pagina af. Het nummer van de nagel blijft hetzelfde, ook als de plek op de pagina verandert. De nieuwe uitvoering varieert in schaal, plaats en afwerking van het motief. Eerder opgeslagen ontwerpen houden hun oorspronkelijke uitvoering.

Bij de sets #41 tot en met #1000 komt de basiskleur op verschillende vingers terug. Een accentnagel krijgt meer detail en de andere nagels nemen een kleur of onderdeel van het patroon over. Het kleurfilter telt ook de kleuren van patronen en charms mee. Met **Zelf ontwerpen** kun je deze lagen aanpassen.

De inspiratie voor de effecten komt onder meer uit het [beautyrapport van Pinterest](https://newsroom.pinterest.com/en-gb/news/beauty-trend-report-2026/). Voor de verdeling van accenten en herhaling van kleuren is gekeken naar de [tips van Polished by Kim](https://www.polishedbykim.co/blog/mix-and-match-nail-art).

### Losse nagels en complete sets

Via **Menu → Losse nagels** zie je standaard alle 1.295 nagels op 22 pagina’s. De eerste 21 pagina’s bevatten elk 60 nagels en de laatste pagina bevat er 35. De verschillende motieven staan vooraan. Zet **Ook varianten tonen** uit voor een korter overzicht van 151 motieven op 3 pagina’s. De teller boven de nagels volgt de gekozen weergave en filters. Je kunt altijd een N-nummer opzoeken. De filters werken op de volledige collectie voordat de app motieven groepeert. Eigen ontwerpen van salons en je favorieten blijven afzonderlijk beschikbaar.

Onder **Nieuw** staan 105 tekeningen met nummer N1191 tot en met N1295. De eerste 100 zijn per vijf gecombineerd tot de 20 nieuwe sets #1004 tot en met #1023. Zoek bijvoorbeeld naar *Koivijver*, *Zomer in Capri* of *Kersencrème*. De laatste vijf nagels zijn losse illustraties.

In **Menu → Complete sets** vind je ook **Marine & ivoor** (#1001), **Ruit & goud** (#1002) en **Blauwe wilg** (#1003) op de eerste pagina. Het filter **Blauw & goud** blijft beschikbaar bij beide collecties. De losse onderdelen staan bij N1181 tot en met N1190. Je kunt de patronen en versieringen aanpassen via **Zelf ontwerpen**. Kies de naam van de huidige hand naast **Beide handen** om alleen die kant te wijzigen.

De illustraties zijn in de app getekend. Voorbeelden van de inspiratie zijn [bordeaux en goud](https://www.pinterest.com/ideas/gold-and-maroon-nails/930234324976/), [blauwe nagels](https://www.pinterest.com/ideas/blue-nails-simple-design/900178830524/), [korte French tips](https://www.pinterest.com/ideas/short-square-french-tip-nails-with-gold-design/941258533151/), [Pinterest Predicts](https://newsroom.pinterest.com/en-gb/news/pinterest-predicts-2027/) en de [mediterrane collectie van Scratch](https://www.scratchmagazine.co.uk/nailart-technique/mediterranean-nail-trend-gallery/).

### Zelf ontwerpen in de Nagelstudio

1. Tik op **Zelf ontwerpen**. Wissel bovenin tussen de handen en tik op een van de vijf nagels. Kies onder **Basis** de kleur, lengte en vorm.
2. Combineer maximaal drie van de 48 **Patronen**. Kies een laag boven de voorbeelden om de kleur te veranderen. Tik opnieuw op het voorbeeld om de laag te verwijderen.
3. Bij **Charms** vind je 56 versieringen. Je kunt er 20 op een nagel zetten. Tik of sleep op de nagel, pas grootte en draaihoek aan en verander bij vormen en lijntjes ook de kleur. Kies **Bij elke tik dezelfde versiering plaatsen** voor een rij parels. Met de pijltjestoetsen kun je de geselecteerde charm verschuiven als de voorbeeldnagel de focus heeft.
4. Met **Nagel bewaren** sla je de losse nagel op in **Bewaard** in deze browser. Met **Mijn wijzigingen** en **Toepassen** voer je alle aanpassingen aan je set tegelijk door. Kies **Deze nagel op 5** of **Deze nagel op 10** om het geselecteerde ontwerp te herhalen. Sluiten zonder toepassen laat de set ongewijzigd.
5. Gebruik **Set opslaan** voor beide handen. De patronen en charms gaan mee als je de set deelt op de blog of naar een stylist stuurt. Een nieuw voorbeeld uit de catalogus vervangt het ontwerp met de versieringen. Met de terugpijl maak je die wijziging ongedaan.

### Nagelvorm kiezen

Tik op een nagel op de hand en kies onder **Nagelvorm** een voorbeeld. Je kunt kiezen uit rond, ovaal, amandel, vierkant, squoval, ballerina (coffin), stiletto en lipstick. Kies in het handmenu **Alle vijf selecteren** om de hele hand aan te passen. Met **Op alle tien** kopieer je alleen de gekozen vorm naar beide handen. De kleuren en ontwerpen van elke nagel blijven behouden.

De vorm blijft staan bij een andere kleur, een regulier ontwerp of een set uit de eerste 1.000 combinaties. De losse nagels uit Blauw & goud en de sets vanaf #1001 brengen hun eigen vorm en lengte mee. Je ziet de vormen op het model, in de camera en op een eigen foto. Een langere vorm steekt verder uit vanaf de vingertop. Bij een eigen foto kun je de plaatsing bijstellen. **Set opslaan** bewaart de vormen per vinger en de download vermeldt elke vorm bij de juiste nagel. Eerder bewaarde sets gebruiken de oorspronkelijke ovale vorm.

### Nagellengte kiezen

Onder **Nagellengte** kies je **Kort**, **Medium**, **Lang** of **Extra lang**. Tik eerst op een nagel of kies **Alle vijf selecteren** in het handmenu. Met **Op alle tien** naast **Nagellengte** geef je beide handen dezelfde lengte. De vorm, kleur en versiering van elke nagel blijven staan.

De lengtes zijn verhoudingen tot het nagelbed. Een precieze maat in millimeters spreek je af met je stylist. Eerdere sets openen op **Medium**, de oorspronkelijke lengte voor elke vorm. De lengte blijft behouden bij een ander ontwerp of een set uit een foto. De download vermeldt de lengte per nagel. Bij een eigen foto kun je de pasvorm vooraf bijstellen met de schuif **Nagelbed**. Een lange eigen nagel kan bij een korter ontwerp nog zichtbaar zijn.

### Per nagel werken

De studio opent met **Rozenhout**, een zachte lak met een takje duinbloemen op de ringvingers. Als je al bezig was, blijft jouw ontwerp staan. Via **Linkerhand** of **Rechterhand** boven het voorbeeld kun je met **Probeer de set Rozenhout** beide handen in die stijl bekijken. Je nagelvormen blijven behouden. Met de pijl terug krijg je je eigen ontwerp weer te zien.

Bij **Ontwerpen** geeft **Verras me** de huidige hand een nieuwe tint met één accentnagel. De twaalf nieuwe tinten en de oorspronkelijke zestig vind je onder **Alle kleuren**. Bij **Complete sets** kiest **Verras me** uit de sets die bij je filters passen.

1. Kies linksboven de linker- of rechterhand. Tik direct op de nagel die je wilt aanpassen. Voor de hele hand open je hetzelfde menu en kies je **Alle vijf selecteren**. Tik weer op één nagel om die apart te bewerken.
2. Kies een ontwerp. Er zijn 1.295 losse nagels inclusief varianten. Gebruik de categorieën, de zoekknop, het filter en de paginaknoppen onderaan. Met het hartje bewaar je een ontwerp.
3. Kies een kleur. Een zelfgekozen kleur blijft op die nagel actief als je een ander patroon kiest. Gebruik **Alle kleuren → Originele ontwerpkleur gebruiken** om de standaardkleur van elk ontwerp terug te zetten. Bij sommige patronen verandert alleen de tip of het detail.
4. Via het menu boven de hand kun je de vijf ontwerpen naar de andere hand kopiëren. Met de twee pijlen maak je wijzigingen ongedaan of voer je ze opnieuw uit.
5. Kies **Set opslaan** voor beide handen. Met **Download** krijg je een PNG met het voorbeeldmodel en per nagel het ontwerp, de kleurcode en eventueel het salonnummer. Laat die afbeelding aan je stylist zien.

## Een set uit een foto maken

1. Kies **Foto scannen** onder de hand. Gebruik bij voorkeur een scherpe foto van één hand met de nagels naar de camera en de vingers iets uit elkaar.
2. In **Fotomatch** geeft de app aan welke nagels gevonden zijn. Kies **Scan bijstellen** om per vinger het kader te verschuiven, te draaien of groter te maken. Het witte stipje hoort aan de nageltop. Bij een foto zonder herkende hand kun je zelf **Nagels aanwijzen** of de **Kleurenmix** gebruiken.
3. **Fotodetails overnemen** legt per nagel een kleine uitsnede over de lak. Vink dit uit om alleen de geschatte lak en stijl te gebruiken. Met **French** en **Nail art** vergelijk je twee varianten op basis van de oorspronkelijke kleuren.
4. Kies **Set gebruiken** voor beide handen of vink **Beide handen** uit om alleen de huidige hand te veranderen. Je kunt daarna in **Zelf ontwerpen** patronen en versieringen toevoegen. Een nieuwe basiskleur of een catalogusontwerp vervangt de uitsnede.

Bij **Foto** of **Camera → Vastleggen** staat het automatische voorstel onder de foto bij **Bekijk set**. De herkenning kan afwijken door belichting, pose en achtergrond. De bronfoto blijft op het apparaat. Uitsneden van nagels worden lokaal bij je ontwerp bewaard en zijn zichtbaar op de PNG die je downloadt. Bij delen als ontwerp op de blog of met je stylist gaan geschatte kleuren, stijlen en je eigen toegevoegde details mee. De uitsneden gaan niet mee.

## Je eigen hand passen

- Kies **Camera** en geef je browser toestemming. Toon de bovenkant van één hand tegelijk. Kies in de app zelf de linker- of rechterset. Houd de vingers iets uit elkaar, met alle vingertoppen in beeld en bij rustig, gelijkmatig licht. Gebruik een achtergrond die afsteekt tegen je huid.
- De camera volgt je hand tijdens het bewegen. **Vastleggen** zet het beeld en de gevonden nagelposities tegelijk stil. Je kunt ook **Foto** kiezen om een bestaande foto te openen. Sleep een nagel op zijn plek en stel de breedte, lengte en hoek bij. Via **Model** keer je terug naar het voorbeeld.
- Herkenning schat de positie en grootte van de nagels. Bij schuin gehouden vingers, weinig licht, lange kunstnagels of een gedraaide duim kan correctie nodig zijn. Schermkleuren en glanseffecten benaderen de echte lak.
- De beelden worden op dit apparaat verwerkt. De app stuurt ze niet naar de server. Het opslaan en downloaden van een set gebruikt het voorbeeldmodel.

## Voor salons

1. Meld je aan via **Account** en kies **Mijn salon**. Voer bij de eerste keer je salonnaam in. Bij de Windows-versie kun je een oudere lokale salon via **Voor salons** met een e-mailadres en wachtwoord openen.
2. Gebruik **Kleur toevoegen** voor één lak. Je kunt de kleur visueel kiezen of een hexcode gebruiken. Noteer eventueel merk en productnummer. Tik op een bestaande kleur om deze te wijzigen.
3. Gebruik **Importeren** voor meerdere kleuren. Plak maximaal 5.000 regels per keer uit een spreadsheet zonder kopregel. Scheid de velden met tabs, komma's of puntkomma's. Bij dezelfde naam én hetzelfde nummer wordt de kleur bijgewerkt.

```text
Rose Velvet, #892341, RV 12
Lilac, #B89AD9, L 34
```

4. Via **Alle kleuren → Van salon** kun je de saloncode of link invoeren. Iedereen met de code ziet de salonnaam en de kleurenkaart. Voor wijzigen is inloggen vereist.

### [Salonbeheer en afspraken](https://do525.github.io/nagels/salon.html?beheer)

Open **Voor salons**. Heb je nog geen salon, maak er dan eerst een aan. Bij de kleurenkaart brengt **Salonbeheer en afspraken** je naar de agenda.

1. Voeg bij **Behandelingen** een naam, duur in kwartieren, prijs in euro en eventueel een omschrijving toe.
2. Voeg bij **Team** ook jezelf toe als je alleen werkt. Stel per stylist de functie, werkdagen en begin- en eindtijd in. Een geactiveerde stylist kan online geboekt worden. Controleer de optionele ManiMiro-gebruikersnaam zorgvuldig. Het gekoppelde account ziet onder **Mijn afspraken** de toegewezen afspraken, ontwerpen en contactgegevens. Alleen de eigenaar beheert klantenkaarten en voorraad.
3. Kies **Salonpagina → Pagina bewerken** voor een logo, huisstijlkleur, introductie, adres en telefoonnummer. Vink publiceren aan en sla op. Deel met klanten de link bij **Salonpagina**. De knop bij **Kleurenkaart** deelt alleen de kleuren. Concepten zijn niet boekbaar.
4. In **Agenda** kun je zoeken, filteren op dag of stylist, afspraken annuleren en behandelingen afronden. De tijden volgen Europe/Amsterdam. Alleen vrije tijdvakken die de volledige behandeling omvatten zijn boekbaar, tot 180 dagen vooruit. Een latere wijziging aan de prijslijst verandert een geboekte prijs niet.
5. Bij **Ontwerpen** zie je beide handen met per vinger het ontwerp, de vorm, de lengte en de kleur. Via **Klanten** beheer je contactgegevens, voorkeuren, interne notities, spaarpunten en de gekoppelde geschiedenis. Een boeking of privéontwerp maakt bij deze salon automatisch een kaart aan voor de betreffende gebruiker.
6. Bij **Voorraad** kun je een bestaande salonkleur kiezen of een ander product invoeren. Houd zelf de hoeveelheden bij met plus en min. Op of onder de ingestelde grens verschijnt **Bijbestellen**.

### Als klant een set sturen of boeken

Open de salonlink en kies **Ontwerp je set**. Je kunt ook een eerder bewaarde set openen. Kies onder de hand **Stuur naar stylist** of **Afspraak maken**. Vul zo nodig de saloncode of link in en log in. Alleen het ontwerp van de tien nagels wordt gedeeld na bevestiging. Een ontwerp blijft privé bij de salon en de gekoppelde stylist. Je kunt ook zonder ontwerp boeken.

Bij **[Mijn afspraken](https://do525.github.io/nagels/salon.html?afspraken)** staan je afspraken en verzonden ontwerpen. Open een afspraak om vóór aanvang te annuleren of kies **Zet in agenda**. Het agendabestand bevat meldingen voor 24 uur en 1 uur van tevoren. Importeer het in een agenda die meldingen ondersteunt. Verwijder bij annulering ook de kopie uit je agenda.

Kies in de online app **Meldingen aanzetten** en geef toestemming voor een automatische browsermelding op dit apparaat binnen 24 uur voor de afspraak. Schakel dit op een gedeeld apparaat weer uit. De melding bevat geen naam, contactgegevens of ontwerp. De levering hangt af van de browser en het apparaat. Er wordt geen e-mail of sms verstuurd.

## Opslag en bereik

Ontwerpen, favorieten en opgeslagen sets staan per webadres in de huidige browser. Het wissen van sitegegevens verwijdert deze gegevens. Download belangrijke sets als afbeelding. De Windows-versie bewaart de accounts en kleuren in een SQLite-database in de map `data`. De oudere lokale salonaccounts gebruiken scrypt. Nieuwe ManiMiro-accounts gebruiken bcryptjs 3.0.3 met kostenfactor 11 en een limiet van 72 UTF-8-bytes. Sessies verlopen na veertien dagen.

De Windows-starter bindt alleen aan dit apparaat. Deel met klanten de link die de online versie aanmaakt. Een adres met 127.0.0.1 werkt alleen op je eigen computer.

## Publicatie

Bij een push naar `main` voert [GitHub Actions](.github/workflows/pages.yml) de tests uit en publiceert alleen de map `public` op GitHub Pages. Kies bij **Settings → Pages → Source** voor **GitHub Actions**. Vanuit GitHub Pages gebruikt ManiMiro de openbare kleurenkaarten en de blog via Sites, zonder saloncookies.

Salonbeheer gebruikt `cloud/worker.mjs` met de D1-binding `DB`. De tabellen staan in `drizzle`. De server controleert ManiMiro-sessies in `cloud/accounts.mjs`. Het sessiecookie is HttpOnly en online ook Secure. Sessietokens en herstelcodes staan alleen als hash in de database. De bestaande ChatGPT-aanmelding blijft via Sites beschikbaar. Gebruik de Worker daarom alleen achter de aanmeldingsdienst van Sites.

De openbare blog gebruikt dezelfde Worker. D1 koppelt berichten en meldingen aan de ingelogde gebruiker. Bij het openen van de blog via GitHub Pages wordt de gekozen set via het URL-fragment doorgegeven. Een foto kies je na het inloggen. Foto’s staan in R2 en zijn via de Worker opvraagbaar zolang het bericht openbaar is. Bij lokaal gebruik staan berichten en foto's in de lokale SQLite-database, los van de openbare blog.

Publiceer wijzigingen aan het salonbeheer of de blog ook vanuit de bijbehorende Sites-projectmap met het projectmanifest in `.openai/hosting.json`, de bindingen `"d1": "DB"` en `"r2": "BUCKET"` en zonder het veld `static`. Bouw met `node cloud/build.mjs` en publiceer de bijbehorende bronversie en build via Sites.

### Techniek van de afspraken

De migratie `drizzle/0003_salon_studio.sql` bewaart de salonadministratie in D1. R2 bewaart het logo. De lokale server gebruikt SQLite. Via `.github/workflows/appointments.yml` roept GitHub Actions tweemaal per uur de online herinneringen aan. De server bepaalt zelf de tijd, de ontvangers en welke ingeplande afspraken in aanmerking komen. Verlopen abonnementen worden verwijderd. De werkelijke verzendtijd kan variëren. Controleer de workflow na veranderingen aan de hosting of het webadres.

## Tests en bronnen

- `node --test tests/business.test.mjs` test de toegang per salon, overlappende boekingen en de automatische herinnering met een gesimuleerde pushdienst.
- `node tests/business.cjs` test de boeking, het ontwerp, de digitale kaart, de voorraad en het agendabestand met een eigenaar, klant en medewerker op een tijdelijke lokale server.

- Met `node --test tests/*.test.mjs` test je de catalogus, lokale registratie en login, accountisolatie, import van 5.000 kleuren en de publieke kleurenkaart in een tijdelijke database.
- `node tests/browser.cjs` gebruikt Playwright en Chrome, apart nodig voor deze test. De test controleert de weergave, bediening, PNG-download, salonworkflow, fotoherkenning en een gesimuleerde camerastream. De test maakt schermafbeeldingen onder `tests/output`.
- `node tests/designer.cjs` controleert de Nagelstudio, het opslaan en opnieuw bewerken van nagels, de weergave op kleine schermen en de plaatsing op duim en pink van de voorbeeldfoto.
- `node tests/collection.cjs` test met een tijdelijke database het beheerdersaccount, de themaplanning en het toevoegen en terugzetten van ontwerpen.
- `node tests/members.cjs` test registratie, profiel, salon, uitloggen op meerdere apparaten en tabbladen, wachtwoordwijziging, herstel en verwijderen met Playwright en Chrome. De distributie van [bcryptjs](https://www.npmjs.com/package/bcryptjs/v/3.0.3) en de licentie staan in `cloud/bcryptjs.mjs`.
- `node tests/blog.cjs` controleert de blog met aparte browsersessies in Playwright en Chrome, inclusief inloggen, accountisolatie en de overdracht van een gekozen set. De test simuleert het online inlogproces en publiceert geen berichten op de echte blog.
- De [voorbeeldhand](public/assets/hand.png) is gemaakt met de ingebouwde imagegen-tool. De [beeldprompt](docs/beeld.md) is bijgevoegd.
- De contouren zijn in de app getekend met de vormgidsen van [OPI](https://www.opi.com/blog/nail-care/how-to-find-the-best-nail-shape-for-your-hands) en [essie](https://www.essie.com/inspiration/nail-shapes) als referentie.
- DM Sans en Bodoni Moda zijn lokale WOFF2-lettertypen van Fontsource. De licentiebestanden staan in `public/assets`.
- De app gebruikt MediaPipe Tasks Vision 0.10.22-rc.20250304 en het Hand Landmarker-model float16 v1. De JavaScript-bundel, WebAssembly-bestanden, het model en de MediaPipe-licentie staan in `public/assets`.

## Samen met andere Studio Thuddo-apps openen

De Windows-starter probeert eerst het bestaande adres op poort 4173. Is dat bezet door een ander programma, dan opent ManiMiro op http://127.0.0.1:4175/. De browser bewaart lokale gegevens per adres. Gebruik voor eerder bewaarde gegevens dezelfde poort en hetzelfde browserprofiel.
