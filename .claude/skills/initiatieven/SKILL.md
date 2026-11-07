---
name: initiatieven
description: Zet de initiatieven-ronde voort - zoekt per gemeente actief naar lokale initiatieven voor gezinnen (veld lokaleInitiatieven). Gebruik bij "/initiatieven", "initiatieven-ronde", "volgende gemeenten voor lokale initiatieven". Optioneel een aantal ("/initiatieven 8") of gemeentenamen ("/initiatieven Leiden, Katwijk"); zonder argument 50 gemeenten in één beurt.
---

# Initiatieven-ronde voortzetten

Argumenten van de gebruiker: $ARGUMENTS

- Een getal: zoveel gemeenten in deze beurt.
- Gemeentenamen: precies die gemeenten (ook als ze al eens gedaan zijn: dan is het een herhaling).
- Niets: de **50** grootste gemeenten die nog niet klaar zijn.

De werkwijze en de controle staan in de skill `gemeenten-onderzoeken`, onderdeel "Initiatieven-ronde"; lees dat onderdeel eerst. De agent heet `initiatieven-onderzoeker` (`.claude/agents/initiatieven-onderzoeker.md`). Volg ook CLAUDE.md (niet committen, hooguit vijf agents tegelijk, steekproeven).

## Stappen
1. `python3 scripts/onderzoek/netwerken.py ophalen` en daarna `netwerken.py overzicht` (stand van Home-Start, Buurtgezinnen, Steunouder).
2. Kies de gemeenten: met namen die namen (slug zoals de bestandsnaam in `src/content/gemeenten/`), anders `python3 scripts/onderzoek/netwerken.py volgende <aantal>` (grootste eerst, slaat over wat in `docs/onderzoek/initiatieven-ronde.md` staat). Zet buurgemeenten met dezelfde welzijnsorganisatie of hetzelfde CJG na elkaar. Noteer per gemeente het aantal initiatieven vóór de beurt.
3. **Werk met een rij van hooguit 5 lopende agents.** Start de eerste 5 `initiatieven-onderzoeker`-agents (op de achtergrond), met in de prompt: gemeentenaam, slug, het scratchpad-pad, het WebSearch-maximum (zie hieronder), en een tip als een buurgemeente met dezelfde organisaties al klaar is (noem dan ook de regionale aanbieders die je bij die buurgemeente in `handmatig` zette). Komt een rapport binnen: eerst die gemeente controleren en afronden (stap 4 tot en met 6), dán pas de volgende agent starten. Zo lopen er nooit meer dan 5 tegelijk en blijft de rij gevuld.
4. Controleer elk rapport zoals het onderdeel "Initiatieven-ronde" beschrijft (steekproef-url openen, `git diff` alleen op `lokaleInitiatieven` en `meta`, labels, geen "CJG" in namen, geen 06-nummers of namen van medewerkers). Stuur een agent terug of verbeter zelf als iets niet klopt. Een agent die een zoekstap oversloeg zonder reden, stuur je terug.
5. Regionale initiatieven uit de rapporten: na controle in `scripts/data/netwerken.json` onder `handmatig`. Twijfels en open gaten (site onbereikbaar, bot-controle) in `docs/onderzoek/twijfels-initiatieven.md`.
6. Werk `docs/onderzoek/initiatieven-ronde.md` **direct na elke gemeente** bij: datum, aantal voor en na, bijzonderheden. Zo kan een afgebroken beurt verder waar hij stopte (`netwerken.py volgende` slaat afgeronde gemeenten over).
7. **Tussenstand:** na elke 10 gemeenten `node scripts/validate-content.mjs` en `npm run format`, en een korte tussenstand aan de gebruiker (gemeenten klaar, WebSearch-teller). Aan het eind moeten beide slagen. Geen build of tests nodig als alleen inhoud veranderde.
8. Meld de gebruiker aan het eind een tabel per gemeente (aantal voor en na, wat er bijkwam in een paar woorden), daaronder wat open staat, welke twijfels op de lijst kwamen, de nieuwe regionale initiatieven in `handmatig`, en het aantal WebSearch-zoekopdrachten van deze beurt.

## WebSearch-budget
De sessielimiet is ongeveer 200 zoekopdrachten, gedeeld met de agents. Houd een teller bij uit de rapporten.
- Tot 25 gemeenten: hooguit 4 per gemeente (zoals in de agent beschreven).
- Meer dan 25 gemeenten: geef in de prompt **hooguit 2** mee; de agent kiest de twee meest beloftevolle zoekopdrachten en doet de rest met curl.
- Staat de teller op 180: start geen nieuwe agents meer met WebSearch. Laat de rest zonder WebSearch doen (stap 6 overslaan, in het rapport vermelden) of stop de beurt en meld waar je bent.

## Context
Bij 50 gemeenten raakt het gesprek vol; de sessie vat dan samen en gaat door. Leg daarom alles wat de volgende stap nodig heeft vast in bestanden (voortgangstabel, twijfellijst, `handmatig`), niet alleen in het gesprek. Lees de volledige agent-transcripties niet in; het rapport is genoeg.
