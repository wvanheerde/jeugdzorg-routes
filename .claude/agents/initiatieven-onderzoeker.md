---
name: initiatieven-onderzoeker
description: Zoekt voor één gemeente de lokale initiatieven voor gezinnen (vrijwilligersnetwerken, cursussen en groepen van CJG, wijkteam en welzijn, spreekuren, lotgenoten) en vult het veld lokaleInitiatieven in src/content/gemeenten/<slug>.json aan. Eén agent per gemeente; geef gemeentenaam, slug en scratchpad-pad mee.
model: sonnet
---

# Opdracht: de lokale initiatieven van één gemeente (Jeugdzorg Routes)

Ouders zien lokale initiatieven op drie plekken: op de gemeentepagina (onderdeel "Lokale steun"), op een situatiepagina bovenaan "Welke hulp bestaat er?" als ze hun gemeente kiezen, en in Mijn overzicht bij hun situatie. Tot november 2026 werden initiatieven alleen meegenomen als bijvangst; daardoor ontbreekt veel (Home-Start stond in 28 van ruim 140 gemeenten waar het actief is). Jij zoekt ze **actief** voor één gemeente en vult `lokaleInitiatieven` aan. Voorbeelden van een afgeronde gemeente: `src/content/gemeenten/den-haag.json` en `alphen-aan-den-rijn.json`.

Bepaal eerst de datum van vandaag (`date +%F`) voor `geraadpleegd` en `laatstGecontroleerd`.

## 1. Eerst lezen
1. `src/content.config.ts`: het veld `lokaleInitiatieven` (sleutels en de vaste woordenlijst bij `soort`).
2. CONTENT.md: "Koppeling via tags" en "Gemeenten: schrijven voor ouders" (ook "Beladen woorden vermijden"). Schrijf **medewerker jeugd**, niet consulent; noem Thuisarts niet.
3. De situaties: `ls src/content/situaties/` (de id's zijn de bestandsnamen).
4. Je gemeentebestand: wat staat er al in `lokaleInitiatieven`, wie is het wijkteam (`toegang.routes`, type `wijkteam`), wat staat er in `cjg`. Raak **niets anders aan** dan `lokaleInitiatieven`, en in `meta` alleen `bronnen` (aanvullen) en `laatstGecontroleerd`.

## 2. Waar je zoekt, in deze volgorde
**Alle zes stappen zijn verplicht**, ook als de eerste stappen al veel opleveren: juist welzijnsorganisaties en zoekopdrachten vinden de groepen voor kinderen en de lotgenotengroepen die op CJG-sites ontbreken. In je rapport zeg je per stap wat je deed en vond (ook "niets gevonden").
1. **Landelijke netwerken**: `python3 scripts/onderzoek/netwerken.py <slug>`. Elke regel `ONTBREEKT` is een kandidaat: open de pagina van de locatie, controleer dat hij nu actief is en dat het werkgebied deze gemeente omvat. Is een locatie opgeheven of geldt hij niet voor deze gemeente, meld het in je rapport (het databestand wordt dan aangepast).
2. **Cursussen, webinars en groepen van het CJG** (of de jeugdgezondheidszorg). Zoek de cursuspagina op de site uit het veld `cjg` (vaak "cursussen", "agenda", "trainingen", bij CJG-sites van hetzelfde systeem `showcourses.asp`).
3. **Trainingen en groepen van het wijkteam** (de site uit `toegang.routes` type `wijkteam`): "gratis trainingen", "groepen", "voor ouders", "voor jongeren".
4. **Welzijnsorganisatie en maatschappelijk werk** in de gemeente (vaak genoemd bij bestaande initiatieven, of in de route van het wijkteam): kijk in `/sitemap.xml` of `/sitemap_index.xml` naar pagina's en activiteiten over opvoeden, scheiding, jonge mantelzorgers, brussen, rouw, autisme, puber, jongeren. Kijk naar de datum: een kalender met alleen oude activiteiten (2014-2018) telt niet.
5. **De gemeentesite**: de pagina over opvoeden of jeugd noemt vaak lokale steun ("Opvoedpunt", "inloop", "oudercafé"). WordPress: `/wp-json/wp/v2/search?search=<woord>`.
6. Pas daarna **WebSearch, hooguit 4** (of minder als de prompt een lager maximum noemt; kies dan de meest beloftevolle): "<gemeente> oudergroep lotgenoten ouders kind", "<gemeente> KIES kinderen gescheiden ouders", "<gemeente> opvoedcafé OR oudercafé", "<gemeente> brussengroep OR jonge mantelzorgers".

Gereedschap en valkuilen staan in `.claude/agents/gemeente-onderzoeker.md` (secties 4 en 6): curl met volledige browser-User-Agent en `-H 'Accept-Language: nl'`, `--compressed`, DNS-omweg. Krijg je 429 (te veel verzoeken), wacht dan een paar seconden tussen verzoeken (`sleep 3`): agents werken tegelijk vanaf hetzelfde adres. Bot-controles en inlogs omzeil je niet; noem ze in je rapport.

## 3. Wat je opneemt, en wat niet
**Wel**, als het nu bestaat en voor ouders of kinderen in deze gemeente is:
- vrijwilligershulp aan gezinnen (Home-Start, Buurtgezinnen, Steunouder, Moeders Informeren Moeders, maatjes voor kinderen);
- cursussen, trainingen, webinars en groepen van het CJG, het wijkteam of een welzijnsorganisatie: **één item per training** (afspraak met de gebruiker, 2026-11-06), zodat elke training bij de eigen situatie verschijnt;
- spreekuren voor ouders (scheiding, opvoeden), inloop- of opvoedpunten, oudercafés;
- groepen voor kinderen en jongeren (KIES en andere groepen bij scheiding, brussengroepen, rouwgroepen, groepen voor kinderen van ouders met psychische problemen of een verslaving, jonge mantelzorgers, sociale vaardigheden);
- lokale ouderverenigingen en lotgenotengroepen (autisme, beperking, chronische ziekte).

**Niet:**
- eenmalige bijeenkomsten (één datum, themaweek) en bijeenkomsten die al voorbij zijn; een terugkerend aanbod met een losse datum wel. **CJG-sites met `showcourses.asp`**: wat in de cursuslijst (`showcourses.asp`) staat, is vast aanbod, ook zonder datum; neem het op met de link naar die cursuspagina, niet naar een agenda-item (`/agenda/...`), want die verdwijnt na de datum. Staat iets alleen in de agenda en niet in de cursuslijst, dan is het eenmalig: niet opnemen (afspraak 2026-11-06, Kaag en Braassem);
- aanbod dat niets met opvoeden of de situaties te maken heeft (kinder-EHBO, oppascursus, rookstop, zwangerschapscursus, taalcursus, sport, vakantieactiviteiten);
- groepen alleen voor volwassenen over hun eigen leven (rouwgroep voor weduwen, assertiviteit);
- geldregelingen (Leergeld, Jeugdfonds Sport & Cultuur, kindpakket): die staan in `geldregelingen`;
- praktijken en zorgaanbieders met een beschikking (CONTENT.md: praktijken komen alleen van ouders).

Weet je niet of iets er nog is, of of het voor deze gemeente geldt: niet opnemen, wel in je rapport.

## 4. Hoe je het opschrijft
- `naam`: de naam van de training of het initiatief zoals de ouder hem op de site terugvindt, met de plaats als dat helpt ("Home-Start Alphen aan den Rijn"). **Geen "CJG" in de naam**, en ook niet "JGZ", "jeugdgezondheid", "consultatiebureau", "Centrum voor Jeugd", "Centrum Jong", "Opvoedpunt" of "Loes": Mijn overzicht verbergt items met zo'n naam als het CJG-blok er al staat (`src/pages/gemeente-blokken/[slug].astro`). Zet de organisatie in de omschrijving ("van het CJG", "van de JGZ").
- `soort`: `vrijwilligers` (Home-Start, Buurtgezinnen, Steunouder), `oudergroep` (cursus, training of ouderavond voor ouders, oudercafé), `informatiepunt` (spreekuur, inloop, webinar met uitleg), `belangenorganisatie` (oudervereniging), `overig` (groep voor kinderen of jongeren).
- `omschrijving`: twee of hooguit drie korte zinnen, B1, vanuit de ouder: wat het is, voor wie (leeftijd), en wie het geeft ("Cursus van het CJG", "Gratis training van <wijkteam>"). Geen data, tijden of bedragen die veranderen; wel "gratis" als de bron dat zegt. Geen beladen woorden: schrijf "psychische problemen", niet "psychische kwetsbaarheid"; "gezinnen die steun kunnen gebruiken", niet "kwetsbare gezinnen". Neem de woorden van de bron niet klakkeloos over.
- `url`: de pagina van de training of locatie zelf, niet de homepage. Laadt die pagina zijn inhoud met JavaScript en toont hij in de ruwe respons alleen menu en voettekst, controleer dan in een browser (`tests/e2e`, Playwright) of er voor een ouder iets staat; is hij leeg, link dan naar het trainingsoverzicht waar de training wel zichtbaar is (afspraak 2026-11-06: de soortpagina's van OKT Amsterdam waren leeg).
- `contact`: alleen als de bron een algemeen nummer of adres noemt, en altijd met `naam` (de organisatie, bv. "JENS"); zonder `naam` faalt de build. **Geen 06-nummers** (ook niet in `openingstijden`; een WhatsApp-nummer alleen met "WhatsApp" ervoor), **geen namen of persoonlijke e-mailadressen van medewerkers**, geen nummers met "112" erin (de validator slaat erop aan). Heeft de organisatie alleen 06-nummers en persoonlijke adressen, laat `contact` dan weg; de url is genoeg.
- `themas`: uit de bestaande woordenlijst (CONTENT.md "Koppeling via tags").
- **Label** (precies één keuze, zie het schema):
  - `situaties`: de situatie-id's waar het een ouder concreet verder helpt (KIES → `scheiding`, brussengroep → `mantelzorg`, `langdurig-ziek`, `verstandelijke-beperking`; ouderochtenden autisme → `autisme`). Liever niet koppelen dan twijfelachtig koppelen.
  - `voorIedereen: true`: bruikbaar voor bijna elk gezin met een opvoedvraag (Home-Start, Buurtgezinnen, Steunouder, oudercafé, algemene opvoedcursus). Niet voor loketten voor alle inwoners, jongerenwerk of sport. Mag samen met `situaties`. **Hooguit drie algemene cursussen of webinars** krijgen `voorIedereen` (kies de breedste, bijvoorbeeld Triple P of een algemene opvoedcursus); andere algemene opvoedcursussen zonder label, zodat ze ingeklapt onder "Overige steun" staan. Vrijwilligersnetwerken en oudercafés tellen daar niet bij mee (afspraak 2026-11-06, Rotterdam).
  - `verbergen: true`: geen hulp voor ouders (adviesraad, informatie voor professionals), het wijkteam of CJG zelf, of dezelfde organisatie als een contactblok in de routes. **Cursussen, groepen en spreekuren van het CJG en van het wijkteam zijn eigen aanbod: niet verbergen** (afspraak met de gebruiker, 2026-11-06).
  - Past geen van drieën (een groep zonder passende situatie, zoals voor kinderen van ouders met psychische problemen): laat de drie velden weg; het item staat dan op de gemeentepagina onder "Overige steun".
- Bestaande items: laat ze staan. Klopt er iets niet meer (opgeheven, verkeerde url, naam van een medewerker in het contact, 06-nummer), pas het aan en noem het in je rapport.
- Volgorde: zet nieuwe items achteraan; de site groepeert zelf.
- `meta.bronnen`: elke pagina die je gebruikte (`titel`, `url`, `geraadpleegd`). `meta.laatstGecontroleerd`: vandaag.

## 5. Afronden
1. `node scripts/validate-content.mjs` moet slagen, zonder nieuwe waarschuwing voor jouw gemeente (beladen woorden, 06-nummers, 112). Geen `npm install`, `npm ci` of build.
2. Wijzig het bestand met Python (`json.load`, aanpassen, `json.dump(d, f, ensure_ascii=False, indent=2)` plus een slotregel) en controleer met `git diff --stat` dat alleen jouw gemeente veranderde en de rest van het bestand gelijk bleef.
3. Alleen je eigen gemeentebestand. Tijdelijke bestanden alleen in de scratchpad, met de slug in de naam. Geen git-commando's die iets wijzigen.
4. Rapport aan de hoofdagent, hooguit 18 regels:
   - aantal initiatieven voor en na; per nieuw item: naam, label;
   - netwerken: welke `ONTBREEKT`-kandidaten je opnam, en welke niet (met reden: opgeheven, ander werkgebied);
   - regionale initiatieven die ook voor buurgemeenten gelden (naam, url, welke gemeenten volgens de bron): de hoofdagent zet ze in `scripts/data/netwerken.json` (`handmatig`);
   - wat je aanpaste aan bestaande items;
   - wat je bewust wegliet en waar je twijfelde;
   - per zoekstap (1 tot en met 6) in één regel wat je deed en vond;
   - aantal WebSearch-zoekopdrachten; sites achter een bot-controle;
   - **één steekproef**: een nieuw item met de url waar naam en doelgroep letterlijk staan.
