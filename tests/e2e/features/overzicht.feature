# language: nl
Functionaliteit: Mijn overzicht
  Mijn overzicht toont bij de keuzes wat de ouder kan doen, bij wie in de gemeente, welke hulp bestaat en welke rechten gelden.
  Keuzes komen uit de url (?k, ?s, ?gemeente, ?l) of uit eerdere bezoeken. De ouder kiest ze op de voorpagina; in het
  overzicht staan ze alleen als samenvatting, met een link terug naar de voorpagina (20-10: de keuzes op twee plekken
  bijhouden voegde weinig toe).

  Scenario: Bovenaan staat een link terug naar de voorpagina
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht"
    Dan zie ik de link "← Terug naar de voorpagina"

  Scenario: De keuzes zijn in het overzicht niet aan te passen
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situatie "ADHD en ADD"
    Dan zie ik "Utrecht · Ik heb nog geen hulp · ADHD en ADD"
    En zie ik de link "Keuzes aanpassen" niet
    En zie ik de knop "Keuzes aanpassen" niet
    En zie ik "In welke gemeente woont u?" niet
    En zie ik de knop "ADHD en ADD" niet

  Abstract Scenario: "Uw keuzes" noemt de keuze met de woorden van de voorpagina
    Henk en Lisa kozen "Ik zoek hulp voor mijn kind" en lazen hier "Ik wil hulp aanvragen" (ronde 27).
    Gegeven ik open het overzicht voor "<vraag>" in "Utrecht"
    Dan zie ik "Utrecht · <keuze>"

    Voorbeelden:
      | vraag                                       | keuze                                   |
      | Ik wil hulp aanvragen                       | Ik heb nog geen hulp                    |
      | Ik maak me zorgen om een kind van een ander | Ik heb zorgen om een kind van een ander |
      | Wij wachten te lang                         | Wij wachten te lang                     |

  Scenario: Zonder keuzes wijst het overzicht naar de voorpagina
    Gegeven ik open de pagina "overzicht/"
    Dan is de hoofdkop "Mijn overzicht"
    En zie ik "Kies op de voorpagina uw gemeente en uw situatie. Dan ziet u hier wat u kunt doen."
    En zie ik de link "← Terug naar de voorpagina"
    En zie ik de kop "Wat kunt u doen" niet

  Scenario: Het overzicht mag niet in zoekmachines
    Gegeven ik open de pagina "overzicht/"
    Dan mag de pagina niet in zoekmachines

  Scenario: De keuzes staan bovenaan samengevat
    Gegeven ik open het overzicht voor "Mijn kind wordt 18" in "Apeldoorn" met de situatie "Verstandelijke beperking" en leeftijd "12 tot 18"
    Dan zie ik "Apeldoorn · Mijn kind wordt 18 · Verstandelijke beperking · 12 tot 18 jaar"

  Scenario: Hulp aanvragen met een gemeente: eerst het wijkteam, met belknop
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht"
    Dan zie ik de kop "Wat kunt u doen"
    En zie ik de kop "Hier meldt u zich in Utrecht"
    En zie ik een belknop

  Scenario: Met een beschikking in handen staat het wijkteam onder de eerste stap, niet bovenaan
    De ouder kent het wijkteam al en leest eerst het besluit na; het wijkteam is nodig als er iets ontbreekt (23-10).
    Gegeven ik open het overzicht voor "Ik heb een beschikking gekregen" in "Utrecht"
    Dan zie ik de kop "Waar u terechtkunt in Utrecht"
    En begint stap 1 met "Lees het besluit na."
    En staat het contact van het wijkteam onder stap 1

  Scenario: Een vraag geeft een eigen kop bij "Wat kunt u doen"
    Gegeven ik open het overzicht voor "Wij wachten te lang" in "Utrecht"
    Dan zie ik de kop "Wat kunt u doen: wij wachten te lang"
    En zie ik "Wordt het erger terwijl u wacht?"

  Scenario: Bij "Het kan niet wachten" staan de hulpnummers, ook zonder gemeente
    Gegeven ik open de pagina "overzicht/?k=spoed"
    Dan zie ik een link om "0800 2000" te bellen
    En zie ik "Kies uw gemeente om de contactgegevens te zien." niet

  Scenario: Een gemeente die nog niet op de site staat
    Gegeven ik open de pagina "overzicht/?k=beginnen&gemeente=_overig"
    Dan zie ik "Uw gemeente staat nog niet op deze site."

  Scenario: Met een situatie verschijnen hulp, therapievormen, rechten en organisaties
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situatie "ADHD en ADD"
    Dan zie ik de koppen:
      | Welke hulp bestaat er?                |
      | Welke therapievormen kunnen passen?   |
      | Rechten en regelingen                 |
      | Organisaties die hierbij passen       |
    En zie ik de kop "Verdieping per situatie" niet

  Scenario: Begint de situatie op school, dan eerst de stappen met school en de aanvraag van jeugdhulp ingeklapt
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Alphen aan den Rijn" met de situatie "School loopt vast of kind zit thuis"
    Dan staan de stappen in deze volgorde:
      | Begin bij school.                                   |
      | Vraag school om een gesprek over wat uw kind      |
      | Komt u er met school niet uit                       |
      | Speelt er thuis of bij uw kind meer                 |
      | Vraag na elk gesprek om de afspraken op papier      |
    En zie ik "Voorbeeldbrief gesprek met school"
    En zie ik "Is er toch jeugdhulp nodig? Zo vraagt u die aan"
    En zie ik "Vraag vóór het eerste gesprek een cliëntondersteuner" niet
    En zie ik "Vraag ook om het besluit van de gemeente op papier" niet

  Abstract Scenario: Bij twee situaties maakt de volgorde van kiezen niet uit, en stap 1 noemt beide ingangen
    Eerst bepaalde de eerst gekozen situatie het hele advies (23-10). Nu gaat de situatie voor die het meest bepaalt waar u
    begint: onveiligheid thuis, dan wat niet kan wachten (een route met spoed), dan wat geen lichte start heeft, dan de volgorde
    op de voorpagina. Begint de andere situatie ergens anders, dan staat die ingang ook in stap 1. Eigen stappen van een situatie
    (zoals school loopt vast) blijven staan, en de aanvraag van jeugdhulp is alleen ingeklapt als geen enkele situatie erom vraagt.
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Alphen aan den Rijn" met de situaties "<eerst>" en "<daarna>"
    Dan staan de stappen in deze volgorde:
      | Begin bij school.                              |
      | Vraag school om een gesprek over wat uw kind |
      | Komt u er met school niet uit                  |
      | Speelt er thuis of bij uw kind meer            |
      | Vraag na elk gesprek om de afspraken op papier |
      | Vraag vóór het eerste gesprek een cliëntondersteuner |
      | Zet uw vraag op papier                         |
      | Vertel eerlijk en volledig                     |
      | Vindt u de stap spannend?                      |
      | Vraag na het gesprek om een verslag op papier  |
    En zie ik "Gedragsproblemen? Ga daarvoor ook naar het wijkteam van uw gemeente."
    En zie ik "Het wijkteam in Alphen aan den Rijn:"
    En zie ik "Is er toch jeugdhulp nodig? Zo vraagt u die aan" niet

    Voorbeelden:
      | eerst                              | daarna                             |
      | School loopt vast of kind zit thuis | Gedragsproblemen                   |
      | Gedragsproblemen                   | School loopt vast of kind zit thuis |

  Abstract Scenario: Een lichte start gaat niet voor een situatie die om jeugdhulp vraagt
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situaties "<eerst>" en "<daarna>"
    Dan begint stap 1 met "Begin bij het wijkteam van uw gemeente."
    En zie ik "Vraag vóór het eerste gesprek een cliëntondersteuner"
    En zie ik "Is er toch jeugdhulp nodig? Zo vraagt u die aan" niet

    Voorbeelden:
      | eerst            | daarna           |
      | Scheiding        | Gedragsproblemen |
      | Gedragsproblemen | Scheiding        |

  Abstract Scenario: Wat niet kan wachten gaat voor, de eigen stappen van de andere situatie blijven
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situaties "<eerst>" en "<daarna>"
    Dan begint stap 1 met "Begin bij de huisarts of jeugdarts."
    En zie ik "School loopt vast of kind zit thuis? Ga daarvoor ook naar school."
    En begint stap 2 met "Vraag school om een gesprek over wat uw kind"

    Voorbeelden:
      | eerst                               | daarna                              |
      | School loopt vast of kind zit thuis | Eetstoornis                         |
      | Eetstoornis                         | School loopt vast of kind zit thuis |

  Scenario: Bij "Extra kosten of kinderbijslag" blijven alleen de rechten en regelingen
    Gegeven ik open de pagina "overzicht/?k=geld&s=adhd"
    Dan zie ik de kop "Rechten en regelingen"
    En zie ik de kop "Welke hulp bestaat er?" niet

  Scenario: Eerder gekozen gemeente wordt onthouden
    Gegeven ik heb eerder gekozen voor de gemeente "Utrecht"
    Als ik open de pagina "overzicht/?k=beginnen"
    Dan zie ik de kop "Hier meldt u zich in Utrecht"

  @desktop
  Scenario: De zijnavigatie toont alleen de onderdelen die er zijn
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situatie "ADHD en ADD"
    Dan staat in de zijnavigatie "Welke hulp"
    En staat in de zijnavigatie "Therapievormen"
    Als ik open de pagina "overzicht/?k=geld&s=adhd"
    Dan staat in de zijnavigatie niet "Welke hulp"
    En staat in de zijnavigatie "Rechten en regelingen"

  Scenario: Bij een contact onder een stap staan telefoon, e-mail en website
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situatie "ADHD en ADD"
    Dan staan bij de contacten onder de stappen telefoon, e-mail en website zoals "Utrecht" ze heeft

  Scenario: Ook in de regel "Liever eerst het wijkteam?" staan telefoon, e-mail en website
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Haarlem" met de situatie "Angst of somberheid"
    Dan zie ik "Dat mag ook:"
    En staan bij de contacten onder de stappen telefoon, e-mail en website zoals "Haarlem" ze heeft

  Scenario: Ook bij het wijkteam onder een latere stap staan telefoon, e-mail en website
    Gegeven ik open het overzicht voor "Wij wachten te lang" in "Haarlem"
    Dan staan bij de contacten onder de stappen telefoon, e-mail en website zoals "Haarlem" ze heeft

  Scenario: "Hierbij handig" in de gemeente: steeds één onderdeel, met tabbladen erboven
    Net als "Waar heb ik recht op?" op de gemeentepagina (07-11). De volgorde is die van de vraag: bij een klacht eerst de klacht.
    De genummerde stappen blijven onder elkaar; daar is de volgorde de boodschap.
    Gegeven ik open het overzicht voor "Ik wil een klacht indienen" in "Utrecht"
    Dan zie ik de tabbladen:
      | Klacht              |
      | Vertrouwenspersoon  |
      | Cliëntondersteuning |
    En is het tabblad "Klacht" gekozen
    En staat alleen het tabblad "Klacht" open
    Als ik het tabblad "Vertrouwenspersoon" kies
    Dan staat alleen het tabblad "Vertrouwenspersoon" open
    En zie ik "luistert, legt uit en helpt"

  Scenario: Bij "De hulp werkt niet" staat bij de vertrouwenspersoon eerst wat die doet
    Elk onderdeel in "Hierbij handig" begint met een korte uitleg; bij de vertrouwenspersoon stond alleen het contact (07-11).
    Gegeven ik open het overzicht voor "De hulp werkt niet" in "Leeuwarden"
    Als ik het tabblad "Vertrouwenspersoon" kies
    Dan zie ik "luistert, legt uit en helpt"

  Scenario: Verandert een antwoord wat er bij de gemeente hoort, dan veranderen de tabbladen mee
    Wie op een aanbieder wacht, heeft geen klacht over het wijkteam en geen postadres nodig (WACHT_NIET); dan blijft één onderdeel
    over, zonder tabbladen.
    Gegeven ik open het overzicht voor "Wij wachten te lang" in "Utrecht"
    Als ik het tabblad "Klacht" kies
    En ik kies "Een plek bij een aanbieder"
    Dan zie ik geen tabbladen onder "Hierbij handig in Utrecht"
    En staat onder "Hierbij handig in Utrecht" precies één blok in beeld

  Scenario: "Andere ingangen": steeds één ingang, met tabbladen erboven
    De ingang uit stap 1 staat hier niet; de andere ingangen zijn alternatieven, net als "Hoe krijg ik hulp?" op de gemeentepagina (07-11).
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situatie "ADHD en ADD"
    Dan zie ik de tabbladen:
      | Via de huisarts |
      | Via school      |
    En is het tabblad "Via de huisarts" gekozen
    En staat alleen het tabblad "Via de huisarts" open
    Als ik het tabblad "Via school" kies
    Dan staat alleen het tabblad "Via school" open

  Scenario: Bij elke ingang staan de voorbeeldbrieven die bij die ingang horen
    Een brief aan de huisarts hoort bij "Via de huisarts", een brief aan school bij "Via school" (07-11). Bij de vraag staan ze dan niet
    nog eens ingeklapt onder "Andere brieven bij deze situatie".
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situatie "ADHD en ADD"
    Dan staat in het tabblad "Via de huisarts" de voorbeeldbrief "Verzoek aan de huisarts of jeugdarts om een verwijzing"
    Als ik het tabblad "Via school" kies
    Dan staat in het tabblad "Via school" de voorbeeldbrief "Verzoek aan school om een gesprek en het ontwikkelingsperspectief"
    En staat in het tabblad "Via school" niet de voorbeeldbrief "Verzoek aan de huisarts of jeugdarts om een verwijzing"
    En zie ik de voorbeeldbrief "Hulpvraag aan het wijkteam of jeugdteam"
    En zie ik de voorbeeldbrief "Verzoek aan de huisarts of jeugdarts om een verwijzing" niet
    En zie ik "Andere brieven bij deze situatie" niet

  Scenario: "Direct regelen" staat bij het tabblad waar het bij hoort
    Een link om online een klacht in te dienen hoort bij het tabblad Klacht, een link naar het wijkteam bij "Via het wijkteam" (07-11).
    Wat nergens bij een tabblad past, blijft onder "Direct regelen" staan.
    Gegeven ik open het overzicht voor "Ik wil een klacht indienen" in "Utrecht"
    Dan staat in het tabblad "Klacht" de link "Klacht indienen bij Lokalis (buurtteam Jeugd & Gezin)"
    En staat in het tabblad "Klacht" niet de link "Vertrouwenspersoon Jeugdstem inschakelen"
    En staat er geen apart blok "Direct regelen"
    Als ik het tabblad "Vertrouwenspersoon" kies
    Dan staat in het tabblad "Vertrouwenspersoon" de link "Vertrouwenspersoon Jeugdstem inschakelen"

  Scenario: Bij de soorten hulp staat eerst wat vaak helpt bij de situatie, met een link naar de situatiepagina
    Wie slaapproblemen kiest, wil weten wat ze zelf kan proberen (persona-test 07-11: Naima vond de tips niet). De punten komen uit
    "Wat helpt vaak" op de situatiepagina. De kaarten "Verdieping per situatie" zijn vervallen: de link staat nu hier.
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Leeuwarden" met de situatie "Slaapproblemen"
    Dan staat onder "Welke hulp bestaat er?" het blok "Wat helpt vaak bij slaapproblemen"
    En staat in dat blok "Een vast ritme en een rustige avond"
    En gaat de link "Lees meer over slaapproblemen: wat helpt en waar het misgaat →" naar "situaties/slaapproblemen/"
    En staat het blok "Wat helpt vaak bij slaapproblemen" boven de kaarten met soorten hulp

  Scenario: Lokale steun staat bij de soorten hulp, niet bij de ingangen
    Lokale steun is zelf hulp, geen ingang: dichtbij en zonder aanvraag, dus vóór de soorten jeugdhulp (07-11), net als op een situatiepagina.
    Gegeven ik open het overzicht voor "Ik wil hulp aanvragen" in "Utrecht" met de situatie "ADHD en ADD"
    Dan staat onder "Welke hulp bestaat er?" de lokale steun van "Utrecht"
    En staat de kop "Soorten jeugdhulp" tussen de lokale steun en de kaarten met soorten hulp
    En staat onder "Andere ingangen in Utrecht" geen lokale steun

  Scenario: Op papier staan in het overzicht alle ingangen en onderdelen, zonder tabbladen
    Gegeven ik open het overzicht voor "Ik wil een klacht indienen" in "Utrecht"
    Als ik het afdrukvoorbeeld bekijk
    Dan zie ik geen tabbladen
    En staat onder "Hierbij handig in Utrecht" meer dan één blok in beeld
