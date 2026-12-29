# Persona-tests

Herhaalbare tests van de site vanuit het perspectief van ouders. AI-agents spelen verzonnen ouders (persona's) met een concreet doel (scenario) en gebruiken de site in een echte browser, op een telefoon- of laptopscherm. Ze denken hardop en schrijven een ervaringsverslag. De hoofdagent beoordeelt daarna tegen vaste criteria: heeft de ouder gevonden wat de site moet bieden, en hoe ging dat?

Dit vervangt geen test met echte ouders. Het vindt wel snel en goedkoop struikelpunten, en laat zien of een wijziging de site beter of slechter maakt. De scenario's zijn ook bruikbaar als takenlijst voor een gebruikerstest met echte ouders.

## Opbouw
| Pad | Wat |
|---|---|
| `personas.md` | De persona's: wie, apparaat, leesniveau, ervaring, gemoed, gedrag |
| `scenarios/*.md` | Per scenario: persona, startpagina, opdracht voor de tester, en de beoordelingscriteria (die de tester niet ziet) |
| `tools/browser.mjs` | Browser-driver die agents stap voor stap bedienen (`kijk`, `klik`, `scroll`, `foto`, `notitie`) en die elke stap logt |
| `tools/setup.sh` | Zet Playwright en Chromium klaar, ook in een container zonder root |
| `runs/<datum>-<label>/` | Uitkomsten per run: `run.md` en `samenvatting.md`; alleen de laatste twee volledige runs hebben ook log, verslag en beoordeling per scenario (oudere details in de git-geschiedenis, opgeruimd 29-12-2026) |

Werkwijze voor een ronde: skill `site-testen` (`.claude/skills/site-testen/SKILL.md`). Agent: `.claude/agents/persona-tester.md`.

## Draaien
In Claude Code: "draai de persona-tests" of `/site-testen`. Handmatig de browser proberen:

```bash
tests/persona/tools/setup.sh
npm run build && npx astro preview --port 4329 --host 127.0.0.1 &
node tests/persona/tools/browser.mjs start proef mobiel /tmp/proef
node tests/persona/tools/browser.mjs proef open http://127.0.0.1:4329/
node tests/persona/tools/browser.mjs proef kijk
node tests/persona/tools/browser.mjs proef stop
```

## Een scenario toevoegen
Kopieer een bestaand scenario. Houd "Voor de tester" in de taal en kennis van de persona, zonder te verraden waar het antwoord staat. Zet onder "Beoordeling" alleen wat nu echt op de site staat of moet staan, controleer dat vooraf.

## Wijzigingen
- 2026-10-12: eerste versie, 8 persona's en 8 scenario's.
- 2026-10-12: browser-driver v2: `kijk` toont alleen wat in beeld is, `scroll` toont het nieuwe beeld. Runs vóór "2026-10-12-basis" gebruikten v1 (hele pagina in één keer).
- 2026-10-12: scenario 05 omgebouwd van nood (dochter wil er niet meer zijn) naar spoed (paniekaanval in het weekend). De site is niet bedoeld voor nood; runs vóór deze datum zijn voor 05 niet vergelijkbaar.
- 2026-10-12: browser-driver v3: tekst en knoppen in documentvolgorde (v2 zette knoppen in een blok soms vóór de kop). Runs tot en met "2026-10-12-ronde2" gebruikten v2.
- 2026-10-12: scenario 04 (Peter) begint op de voorpagina in plaats van op de gemeentepagina van Apeldoorn. De site is ingericht op de route vanaf de voorpagina. Runs vóór deze datum zijn voor 04 niet vergelijkbaar op stappen.
- 2026-10-13: scenario 08 (Henk) bijgewerkt: Aalten is sinds 2026-10-12 onderzocht, dus de beoordeling toetst nu de Aalten-gegevens en of "wijkteam" en de eigen teamnaam begrijpelijk zijn. Runs vóór ronde 10 zijn voor 08 niet vergelijkbaar.
- 2026-10-13: 7 persona's en scenario's toegevoegd (09 Lisa thuiszitter, 10 Ahmed scheiding, 11 Ingrid pgb, 12 Kees geen besluit, 13 Naima hulp werkt niet/EMDR, 14 Rob "Hoe gaat het hier?", 15 Monique zorgen om kinderen van haar zus). Totaal 15.
- 2026-10-13 (na ronde 16): `kijk` toont een regelovergang (`<br>`) als " / ". Daarvoor plakten regels aan elkaar ("Postbus 901505600 RB"); runs tot en met ronde 16 lazen adressen in brieven zo.
- 2026-10-18: knelpunt "Wij verhuizen of de hulp stopt" gesplitst in "Wij verhuizen" en "De hulp stopt". Persona Bas en scenario 16 (aanbieder stopt, Zwolle) toegevoegd. Totaal 16.
- 2026-10-18: scenario's 17 (Mark, klacht aan de aanbieder) en 18 (Sanne, klacht bij het wijkteam, telefoon) toegevoegd voor de klachtbrieven met keuzes. Totaal 18.
- 2026-10-19: persona Linda en scenario 19 (gezag onbekend: niet getrouwd, erkenning in 2018, Amersfoort) toegevoegd voor de verdieping "Wie heeft het gezag?". Totaal 19.
- 2026-10-19: persona Yvonne en scenario 20 (besluit loopt af op 30 november en er is meer nodig, Haarlem) toegevoegd voor de verdieping bij "Ik wil hulp uitbreiden". Totaal 20.
- 2026-10-20 (na ronde 24): scores gemak en vertrouwen als rapportcijfer van 1 tot 10 (6 voldoende, 8 goed) in plaats van 1 tot 7. Oude scores omrekenen met 1 + (x − 1) × 1,5 en dat vermelden bij een vergelijking.
- 2026-10-23: scenario's 21 (Sanne, besluit nalezen en bezwaartermijn, Emmen), 22 (Fatima, besluit begrijpen, Rotterdam), 23 (Lisa, logboek, Haarlem) en 24 (Naima, "Dit is mijn kind", Leeuwarden) toegevoegd voor de vellen om af te drukken. Totaal 24.
- 2026-10-24: scenario's 25 (Mark, brief terugvinden), 26 (Ingrid, woord opzoeken), 27 (Naima, in een zin, telefoon) en 28 (Sanne, in een zin, telefoon) toegevoegd voor de zoekfunctie in het menu. De opdracht noemt de zoekfunctie niet. Totaal 28.
