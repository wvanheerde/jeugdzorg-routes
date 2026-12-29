# language: nl
Functionaliteit: Gemeenten
  Alle gemeenten staan op een lijst met een zoekveld; elke gemeente heeft een eigen pagina.

  Scenario: De lijst met gemeenten doorzoeken
    Gegeven ik open de pagina "gemeenten/"
    Dan is de hoofdkop "Gemeenten"
    Als ik "Noordenveld" zoek in "Zoek gemeente"
    Dan zie ik alleen de gemeente "Noordenveld"

  Abstract Scenario: Zoeken op een woonplaats vindt de gemeente (<pagina>)
    Wie in Huppel of Ter Aar woont, weet niet altijd onder welke gemeente dat valt (24-10). Gezocht wordt op het begin van een woord in de
    woonplaats, met dezelfde namen als op de gemeentepagina (src/lib/woonplaatsen.ts): "Huppel", niet "Winterswijk Huppel".
    Gegeven ik open de pagina "<adres>"
    Als ik "huppel" zoek in "Zoek gemeente"
    Dan zie ik alleen de gemeente "Winterswijk"
    En zie ik "Huppel valt onder deze gemeente."

    Voorbeelden:
      | pagina     | adres      |
      | Gemeenten  | gemeenten/ |
      | voorpagina | /          |

  Scenario: Woonplaatsen die met dezelfde letters beginnen, staan er allebei
    "Ter Aar" (Nieuwkoop) en "Ter Aard" (Assen): bij "ter aar" staan ze er allebei, elk met de woonplaats erbij. Dat is gewenst.
    Gegeven ik open de pagina "gemeenten/"
    Als ik "ter aar" zoek in "Zoek gemeente"
    Dan zie ik "Ter Aar valt onder deze gemeente."
    En zie ik "Ter Aard valt onder deze gemeente."

  Scenario: Wie op de naam van de gemeente zoekt, ziet geen regel over een woonplaats
    Gegeven ik open de pagina "gemeenten/"
    Als ik "Nieuwkoop" zoek in "Zoek gemeente"
    Dan zie ik alleen de gemeente "Nieuwkoop"
    En zie ik "valt onder deze gemeente" niet

  Scenario: De tegels in de lijst noemen geen datum
    De datum van bijwerken helpt ouders niet bij het kiezen; de datum staat op de pagina van de gemeente zelf (21-10).
    Gegeven ik open de pagina "gemeenten/"
    Dan noemen de tegels van de gemeenten geen datum

  Scenario: Geen gemeente gevonden
    Gegeven ik open de pagina "gemeenten/"
    Als ik "Atlantis" zoek in "Zoek gemeente"
    Dan zie ik "Geen gemeente gevonden."

  Scenario: De pagina van een gemeente
    Gegeven ik open de pagina "gemeenten/utrecht/"
    Dan is de hoofdkop "Jeugdzorg in Utrecht"
    En zie ik de kop "Hier meldt u zich in Utrecht"
    En zie ik een belknop
    En zie ik de koppen:
      | Hoe krijg ik hulp?                          |
      | Waar heb ik recht op?                       |
      | Welke hulp is er?                           |
      | Hoe gaat het met de jeugdhulp in Utrecht?   |

  Scenario: Onder "Hoe krijg ik hulp?" staat steeds één ingang, met tabbladen erboven
    Vier ingangen onder elkaar maakten het blok lang, terwijl de meeste ouders bij het wijkteam beginnen (07-11). Met tabbladen
    boven het blok wisselt de ouder tussen de ingangen; er staat altijd precies één in beeld. Andere ingangen van de gemeente
    (een CJG-spreekuur, een loket) horen bij het tabblad van het wijkteam.
    Gegeven ik open de pagina "gemeenten/utrecht/"
    Dan zie ik de tabbladen:
      | Via het wijkteam |
      | Via de huisarts  |
      | Via school       |
      | Spoed            |
    En is het tabblad "Via het wijkteam" gekozen
    En staat alleen het tabblad "Via het wijkteam" open
    Als ik het tabblad "Via de huisarts" kies
    Dan is het tabblad "Via de huisarts" gekozen
    En is het tabblad "Via het wijkteam" niet gekozen
    En staat alleen het tabblad "Via de huisarts" open
    Als ik het tabblad "Via de huisarts" kies
    Dan staat alleen het tabblad "Via de huisarts" open

  Scenario: Met de pijltjestoetsen naar het volgende tabblad
    Gegeven ik open de pagina "gemeenten/utrecht/"
    Als ik het tabblad "Via het wijkteam" kies
    En ik op "pijl rechts" druk
    Dan is het tabblad "Via de huisarts" gekozen
    En staat alleen het tabblad "Via de huisarts" open

  Scenario: Vanuit het blok bovenaan gaat u meteen naar de ingang bij spoed
    Gegeven ik open de pagina "gemeenten/utrecht/"
    Als ik klik op "kan het niet wachten?"
    Dan is het tabblad "Spoed" gekozen
    En staat alleen het tabblad "Spoed" open
    En zie ik de kop "Kan het niet wachten?"

  Scenario: Een link naar een ingang opent dat tabblad
    Gegeven ik open de pagina "gemeenten/utrecht/#ingang-school"
    Dan is het tabblad "Via school" gekozen
    En staat alleen het tabblad "Via school" open

  Scenario: Onder "Waar heb ik recht op?" staat steeds één recht, met tabbladen erboven
    Net als bij de ingangen: vijf rechten onder elkaar maakten het blok lang (07-11). De kop in het blok zegt waar het recht over gaat.
    Onder elk tabblad eerst een vaste uitleg (uit Landelijk, onderdeel 3 en 7), daarna hoe het in deze gemeente gaat.
    Gegeven ik open de pagina "gemeenten/utrecht/"
    Dan zie ik de tabbladen:
      | Cliëntondersteuning |
      | Pgb                 |
      | Klacht              |
      | Bezwaar             |
      | Vertrouwenspersoon  |
    En is het tabblad "Cliëntondersteuning" gekozen
    En staat alleen het tabblad "Cliëntondersteuning" open
    En zie ik "Juist dan maakt de hulp vaak het verschil."
    Als ik het tabblad "Pgb" kies
    Dan zie ik "uitlegt waarom de hulp via de gemeente niet past;"
    Als ik het tabblad "Klacht" kies
    Dan zie ik "Over een besluit maakt u bezwaar."
    En zie ik de link "Voorbeeldbrief klacht bij het wijkteam →"
    Als ik het tabblad "Bezwaar" kies
    Dan staat alleen het tabblad "Bezwaar" open
    En zie ik de kop "Bezwaar: tegen een besluit, binnen 6 weken"
    En zie ik "Weet u nog niet precies wat u wilt schrijven?"
    En zie ik de link "Voorbeeldbrief bezwaar →"

  Scenario: Op papier staan alle ingangen, rechten en regelingen, zonder de tabbladen
    Gegeven ik open de pagina "gemeenten/utrecht/"
    Als ik het afdrukvoorbeeld bekijk
    Dan zie ik de kop "Kan het niet wachten?"
    En zie ik de kop "Bezwaar: tegen een besluit, binnen 6 weken"
    En zie ik de kop "Regelingen bij een laag inkomen"
    En zie ik geen tabbladen

  Scenario: Een link naar de ervaringen klapt die open
    Gegeven ik open de pagina "gemeenten/utrecht/#ervaringen"
    Dan staat het onderdeel "Lees wat we vonden" open

  # Het register schrijft verkorte nummers als "(014) 030"; op de site staat het zoals u het intoetst.
  Scenario: Een verkort nummer van de gemeente staat er zoals u het belt
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situatie "School loopt vast of kind zit thuis"
    Dan zie ik "Bel de gemeente op 14 030"
    En zie ik een link om "14030" te bellen

  Scenario: Bij veel lokale steun: wat bij elk gezin past, en per situatie via een keuzelijst
    Met tientallen groepen en trainingen werd de pagina te lang (Den Haag, 06-11). Algemene steun (Home-Start, Buurtgezinnen, een
    opvoedcafé) past bij bijna elk gezin en staat eerst in beeld. De rest staat per situatie; een gemeente heeft tot vijftien
    situaties, te veel voor tabbladen, daarom kiest u de situatie in een keuzelijst (07-11).
    Gegeven ik open de pagina van een gemeente met meer dan zes lokale initiatieven, ook voor elk gezin
    Dan is het tabblad "Voor elk gezin" gekozen
    En staan de initiatieven voor elk gezin als kaart onder "Voor elk gezin"
    Als ik het tabblad "Bij een situatie" kies
    Dan staat in de keuzelijst "Situatie" elke situatie met lokale steun, met het aantal initiatieven erin
    En staan alleen de initiatieven van de gekozen situatie in beeld
    Als ik in de keuzelijst "Situatie" de laatste situatie kies
    Dan staan alleen de initiatieven van de gekozen situatie in beeld

  Scenario: Een situatie die u eerder koos, staat bij lokale steun al klaar
    Wie op de voorpagina een situatie koos, ziet meteen de lokale steun daarbij (07-11).
    Gegeven ik open de pagina van een gemeente met meer dan zes lokale initiatieven, ook voor elk gezin
    Als ik eerder de laatste situatie met lokale steun in die gemeente koos
    Dan is het tabblad "Bij een situatie" gekozen
    En is in de keuzelijst "Situatie" die situatie gekozen
    En staan alleen de initiatieven van de gekozen situatie in beeld

  Scenario: Bij weinig lokale steun staan alle initiatieven als kaart
    Gegeven ik open de pagina van een gemeente met hooguit zes lokale initiatieven
    Dan staan alle lokale initiatieven als kaart
    En zie ik de kop "Bij een bepaalde situatie" niet
