# language: nl
Functionaliteit: Landelijk, organisaties en over deze site

  Scenario: Landelijke rechten
    Gegeven ik open de pagina "landelijk/"
    Dan is de hoofdkop "Waar u landelijk recht op heeft"
    En zie ik de kop "De Jeugdwet in het kort"

  Scenario: Bij de rechten als ouder staat wie toestemming geeft voor hulp
    Ook wie niet via "Wij zijn uit elkaar" komt, vindt daar of de andere ouder moet meebeslissen (Linda, ronde 25).
    Gegeven ik open de pagina "landelijk/"
    Als ik het tabblad "Meer rechten" kies
    Dan zie ik de kop "Wie geeft toestemming voor hulp? (gezag)"
    En zie ik "vraag dan een gratis uittreksel aan uit het gezagsregister"

  Scenario: Op Landelijk staat hoe het met de jeugdhulp in Nederland gaat, uit het onderzoek bij alle gemeenten
    Het beeld komt uit de 342 gemeentepagina's en landelijke bronnen (23-10). Eigen tellingen staan er als eigen telling, met de datum. Elk onderwerp sluit af met een korte conclusie, zonder links (24-10).
    Gegeven ik open de pagina "landelijk/"
    Dan zie ik de kop "Hoe gaat het met de jeugdhulp in Nederland?"
    En zie ik de tabbladen:
      | Wachten       |
      | Toegang       |
      | Ervaringen    |
      | Steun en geld |
      | Zo geteld     |
    En zie ik "Kort gezegd: wachten op jeugdhulp speelt in veel gemeenten"
    Maar zie ik "Wat betekent dit voor u?" niet
    Als ik het tabblad "Zo geteld" kies
    Dan zie ik de kop "Zo hebben we geteld"
    En zie ik "Dit zijn onze eigen tellingen"

  Scenario: Grote onderdelen op Landelijk hebben tabbladen, met steeds één stuk in beeld
    Net als op de gemeentepagina (07-11). De inleiding van het onderdeel staat boven de tabbladen. "Hulp vragen" is één betoog dat
    je op volgorde leest: daar geen tabbladen.
    Gegeven ik open de pagina "landelijk/"
    Dan zie ik de tabbladen:
      | Cliëntondersteuning   |
      | Pgb                   |
      | Bezwaar               |
      | Klacht                |
      | Vertrouwenspersoon    |
      | Meer rechten          |
      | Dubbele kinderbijslag |
      | Extra kinderbijslag   |
      | Andere regelingen     |
      | Twee loketten         |
      | Passend onderwijs     |
      | Wanneer               |
      | Waar ze raken         |
    En staat alleen het tabblad "Cliëntondersteuning" open
    Als ik het tabblad "Meer rechten" kies
    Dan staat alleen het tabblad "Meer rechten" open
    En zie ik de kop "Samen beslissen over de hulp"
    En zie ik de kop "Inzage en privacy"
    En heeft het onderdeel "Hulp vragen: eerlijk, volledig en zonder schaamte" geen tabbladen

  Scenario: Bij een tabblad op Landelijk staan de links om het direct te regelen, en nergens anders
    Wie leest over een pgb, kan het daar ook aanvragen (07-11). Elke link staat één keer op de pagina; in "Wlz aanvragen" staat
    alleen wat bij geen tabblad hoort.
    Gegeven ik open de pagina "landelijk/"
    Dan staat in het tabblad "Dubbele kinderbijslag" de link "Dubbele kinderbijslag aanvragen (SVB)"
    Als ik het tabblad "Pgb" kies
    Dan staat in het tabblad "Pgb" de link "Pgb aanvragen: stappenplan (Per Saldo)"
    En staat in het tabblad "Pgb" niet de link "Dubbele kinderbijslag aanvragen (SVB)"
    Als ik het tabblad "Vertrouwenspersoon" kies
    Dan staat in het tabblad "Vertrouwenspersoon" de link "Vertrouwenspersoon inschakelen (Jeugdstem)"
    En staat de link "Pgb aanvragen: stappenplan (Per Saldo)" één keer op de pagina
    En staat de link "Dubbele kinderbijslag aanvragen (SVB)" één keer op de pagina
    Als ik het tabblad "Bezwaar" kies
    Dan staat in het tabblad "Bezwaar" niet de link "Bezwaar tegen een CIZ-besluit"

  Scenario: Een link naar een stuk achter een tabblad opent dat tabblad
    Gegeven ik open de pagina "landelijk/#wie-geeft-toestemming-voor-hulp-gezag"
    Dan is het tabblad "Meer rechten" gekozen
    En zie ik de kop "Wie geeft toestemming voor hulp? (gezag)"

  Scenario: Op papier staan alle stukken van Landelijk onder elkaar, zonder tabbladen
    Gegeven ik open de pagina "landelijk/"
    Als ik het afdrukvoorbeeld bekijk
    Dan zie ik geen tabbladen
    En zie ik de kop "Wie geeft toestemming voor hulp? (gezag)"
    En zie ik de kop "Zo hebben we geteld"

  @mobiel
  Scenario: Op de telefoon schuift de inhoudsopgave met pijlknoppen
    Gegeven ik open de pagina "landelijk/"
    Dan heeft de inhoudsopgave rechts een pijl "Meer onderwerpen"
    Als ik op de pijl "Meer onderwerpen" druk
    Dan heeft de inhoudsopgave links een pijl "Vorige onderwerpen"

  Scenario: Organisaties doorzoeken
    Gegeven ik open de pagina "organisaties/"
    Dan is de hoofdkop "Organisaties die u verder helpen"
    Als ik "xyzzy" zoek in "Zoek organisatie"
    Dan zie ik "Geen organisatie gevonden."

  Scenario: Over deze site
    Gegeven ik open de pagina "over/"
    Dan is de hoofdkop "Over deze site"
    En zie ik de koppen:
      | Een fout melden |
      | Privacy         |
