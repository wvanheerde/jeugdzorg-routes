#!/usr/bin/env python3
"""Landelijke netwerken van steun voor gezinnen, per gemeente (scripts/data/netwerken.json).

Gebruik:
  python3 scripts/onderzoek/netwerken.py ophalen          locaties opnieuw ophalen bij de netwerken; de handmatige lijst blijft bewaard
  python3 scripts/onderzoek/netwerken.py <slug> [...]     kandidaten voor een gemeente, en of ze al in lokaleInitiatieven staan
  python3 scripts/onderzoek/netwerken.py overzicht        per netwerk: gemeenten met een locatie, en hoeveel daarvan het nog missen
  python3 scripts/onderzoek/netwerken.py volgende [n]     de n grootste gemeenten (inwoners) die nog niet in docs/onderzoek/initiatieven-ronde.md
                                                          staan; standaard 5

Netwerken met een openbare locatielijst: Home-Start (JSON achter de kaart), Buurtgezinnen (pagina /waar/), Steunouder
(pagina /waar/) en Mama Vita (regiogroepen uit de agenda in de sitemap; alleen groepen met een volgende bijeenkomst). Regionale initiatieven zonder landelijke lijst (zoals het Kenniscentrum Kind en Scheiding in Haaglanden)
staan onder "handmatig" in het databestand; vul die alleen aan na controle op de eigen site.

Een kandidaat is een aanwijzing, geen feit: open de pagina van de locatie, controleer dat het netwerk daar nu actief is en
neem pas dan een initiatief op (met eigen omschrijving, contact en label, zie .claude/agents/gemeente-onderzoeker.md).
Werkgebieden met een naam die het script niet aan een gemeente kan koppelen ("Leidse regio") staan onder "niet gekoppeld".
"""
import difflib
import glob
import html
import json
import os
import re
import sys
import time
import urllib.request
from datetime import date

PAD = 'scripts/data/netwerken.json'
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 Chrome/126 Safari/537.36'

NETWERKEN = {
    'home-start': {
        'naam': 'Home-Start',
        'omschrijving': 'Een getrainde vrijwilliger komt wekelijks thuis bij gezinnen met kinderen tot 18 jaar (vaak via Humanitas).',
        'domeinen': ['home-start.nl'],  # niet humanitas.nl: dat zijn ook andere activiteiten
        'herken': r'home[- ]?start',
        'label': {'voorIedereen': True},
    },
    'buurtgezinnen': {
        'naam': 'Buurtgezinnen',
        'omschrijving': 'Koppelt een gezin dat steun kan gebruiken aan een steungezin in de buurt.',
        'domeinen': ['buurtgezinnen.nl'],
        'herken': r'buurtgezin',
        'label': {'voorIedereen': True},
    },
    'steunouder': {
        'naam': 'Steunouder',
        'omschrijving': 'Een steunouder vangt een kind regelmatig op, zodat ouders even op adem komen.',
        'domeinen': ['steunouder.nl'],
        'herken': r'steunouder',
        'label': {'voorIedereen': True},
    },
    'mama-vita': {
        'naam': 'Mama Vita',
        'omschrijving': 'Ontmoetingsgroepen voor moeders van een kind met autisme, geleid door een regiomoeder (ervaringsdeskundige '
                        'vrijwilliger); ook online (Mama Vita Connect).',
        'domeinen': ['mamavita.nl'],
        'herken': r'mama ?vita',
        'label': {'situaties': ['autisme']},
    },
}

# Namen in werkgebieden die geen gemeente of woonplaats zijn. Leeg laten als het werkgebied onduidelijk is: dan meldt het
# script "niet gekoppeld" en zoekt de onderzoeker het op.
ALIASSEN = {
    'alphen a/d rijn': ['alphen-aan-den-rijn'],
    'leidse regio': ['leiden', 'leiderdorp', 'oegstgeest', 'zoeterwoude'],
    '043': ['maastricht'],
    # Regionamen van Mama Vita (besluit gebruiker 07-11-2026: de groep geldt voor de hele regio).
    'achterhoek': ['aalten', 'berkelland', 'bronckhorst', 'doetinchem', 'montferland', 'oost-gelre', 'oude-ijsselstreek',
                   'winterswijk'],
    'twente': ['almelo', 'borne', 'dinkelland', 'enschede', 'haaksbergen', 'hellendoorn', 'hengelo', 'hof-van-twente', 'losser',
               'oldenzaal', 'rijssen-holten', 'tubbergen', 'twenterand', 'wierden'],
    'drechtsteden': ['alblasserdam', 'dordrecht', 'hardinxveld-giessendam', 'hendrik-ido-ambacht', 'papendrecht', 'sliedrecht',
                     'zwijndrecht'],
    'ijmond': ['beverwijk', 'heemskerk', 'velsen'],
}
PROVINCIE_URL = {  # provincie in de url van Buurtgezinnen
    'brabant': 'Noord-Brabant', 'drenthe': 'Drenthe', 'flevoland': 'Flevoland', 'friesland': 'Fryslân', 'gelderland': 'Gelderland',
    'groningen': 'Groningen', 'limburg': 'Limburg', 'noord-holland': 'Noord-Holland', 'overijssel': 'Overijssel', 'utrecht': 'Utrecht',
    'zeeland': 'Zeeland', 'zuid-holland': 'Zuid-Holland',
}


def haal(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'nl'})
    return urllib.request.urlopen(req, timeout=60).read().decode('utf-8', 'replace')


# ---------- gemeenten herkennen ----------
def norm(s):
    s = re.sub(r'\s*\((nh|l|lb|gld|nb|zh|ut|fr|gn|dr|ov|zl|fl)\)\s*$', '', s.strip(), flags=re.I)
    return re.sub(r'\s+', ' ', s.lower().replace('-', ' ').replace('‐', ' ')).strip()


def gemeenten():
    """slug -> (naam, provincie)"""
    uit = {}
    for f in glob.glob('src/content/gemeenten/*.json'):
        d = json.load(open(f))
        uit[os.path.basename(f)[:-5]] = (d['naam'], d.get('provincie', ''))
    return uit


GEM = gemeenten()
PER_NAAM = {}
for slug, (naam, _) in GEM.items():
    PER_NAAM.setdefault(norm(naam), []).append(slug)
WOONPLAATS = {}
for plaats, slug in json.load(open('public/woonplaatsen.json')):
    WOONPLAATS.setdefault(norm(plaats), set()).add(slug)


def koppel(tekst, provincie=None):
    """Gemeenten in een werkgebied ("Buren, Neder-Betuwe, Tiel ... en Zaltbommel"). Geeft (slugs, niet gekoppelde delen)."""
    t = norm(tekst)
    if t in ALIASSEN:
        return list(ALIASSEN[t]), []
    slugs, dubbel, rest = [], [], t
    # Eerst hele gemeentenamen, langste eerst (zodat "bergen op zoom" niet als "bergen" telt).
    for naam in sorted(PER_NAAM, key=len, reverse=True):
        if re.search(rf'(?<![a-z]){re.escape(naam)}(?![a-z])', rest):
            (slugs if len(PER_NAAM[naam]) == 1 else dubbel).append(PER_NAAM[naam] if len(PER_NAAM[naam]) > 1 else PER_NAAM[naam][0])
            rest = re.sub(rf'(?<![a-z]){re.escape(naam)}(?![a-z])', ' ', rest)
    # Dubbele naam ("Bergen"): de provincie uit de url, anders die van de andere gemeenten in het werkgebied; anders allebei.
    provincies = {GEM[s][1] for s in slugs}
    prov = provincie or (next(iter(provincies)) if len(provincies) == 1 else None)
    for kandidaten in dubbel:
        slugs += [s for s in kandidaten if GEM[s][1] == prov] or kandidaten
    # Wat overblijft: losse delen als woonplaats (oude gemeente, stadsdeel).
    nietGekoppeld = []
    for deel in re.split(r',|&|/|\(|\)|\ben\b|\s-\s', rest):
        deel = deel.strip(' .')
        if not deel or deel in ('home start', 'regio', 'gemeente', 'gemeenten'):
            continue
        hits = WOONPLAATS.get(deel) or WOONPLAATS.get(deel.split(' ')[0])
        # Tikfouten op de bronsite ("Meijerijstad", "Stedebroec"): alleen een heel dichtbije gemeentenaam.
        bijna = difflib.get_close_matches(deel, PER_NAAM, n=1, cutoff=0.88)
        if hits and len(hits) == 1:
            slugs += list(hits)
        elif deel in ALIASSEN:
            slugs += ALIASSEN[deel]
        elif bijna and len(PER_NAAM[bijna[0]]) == 1:
            slugs += PER_NAAM[bijna[0]]
        else:
            nietGekoppeld.append(deel)
    return sorted(set(slugs)), nietGekoppeld


# ---------- ophalen per netwerk ----------
def home_start():
    data = json.loads(haal('https://www.home-start.nl/location-json-data'))
    locaties = {}
    for x in data:
        if not x.get('homestart'):
            continue
        naam = x['location'].strip()
        # Sommige locaties staan er dubbel in (ook met een nieuwsbericht als url); de vermelding met werkgebied wint.
        if naam in locaties and not x.get('gemeente'):
            continue
        werkgebied = x.get('gemeente') or naam
        slugs, niet = koppel(werkgebied)
        if not slugs:  # werkgebied als postcodes ("2611 - 2629"): dan de naam van de locatie
            slugs, niet = koppel(naam)
        locaties[naam] = {'naam': f'Home-Start {naam}'.replace('Home-Start Home-Start', 'Home-Start'), 'url': x['url'],
                          'werkgebied': werkgebied, 'gemeenten': slugs, 'nietGekoppeld': niet}
    return sorted(locaties.values(), key=lambda l: l['naam'])


def buurtgezinnen():
    t = haal('https://www.buurtgezinnen.nl/waar/')
    per_url = {}
    for url, prov, naam in re.findall(r'href="(https://www\.buurtgezinnen\.nl/waar/([^/"]+)/[^/"]+/)"[^>]*>([^<]+)<', t):
        naam = html.unescape(naam).strip()
        slugs, niet = koppel(naam, PROVINCIE_URL.get(prov))
        l = per_url.setdefault(url, {'naam': '', 'url': url, 'werkgebied': [], 'gemeenten': [], 'nietGekoppeld': []})
        l['werkgebied'].append(naam)
        l['gemeenten'] = sorted(set(l['gemeenten'] + slugs))
        l['nietGekoppeld'] = list(dict.fromkeys(l['nietGekoppeld'] + niet))
    for l in per_url.values():
        l['werkgebied'] = ', '.join(dict.fromkeys(l['werkgebied']))
        l['naam'] = f"Buurtgezinnen {l['werkgebied']}"
    return sorted(per_url.values(), key=lambda l: l['naam'])


def steunouder():
    t = haal('https://steunouder.nl/waar/')
    t = t.split('Sterke Schakels locaties')[0]  # daarna een ander programma
    per_url = {}
    for url, naam in re.findall(r"<a href='(https://steunouder\.nl/[^']+/)'>([^<]+)</a>", t):
        naam = html.unescape(naam).strip()
        slugs, niet = koppel(naam)
        per_url[url] = {'naam': f'Steunouder {naam}', 'url': url, 'werkgebied': naam, 'gemeenten': slugs, 'nietGekoppeld': niet}
    return sorted(per_url.values(), key=lambda l: l['naam'])


MAMA_VITA_NIET_REGIO = r'landelijke dag|connect|webinar|lezing|online'  # landelijke of online activiteiten, geen regiogroep
# Delen van een regionaam die te ruim of onduidelijk zijn, of die koppel() verkeerd leest ("Zeeland" is ook een dorp in
# Maashorst): weghalen vóór het koppelen en als "niet gekoppeld" melden. Dan telt alleen de plaats van samenkomst.
MAMA_VITA_REGIO_WEG = r'zeeland|west\s*-?\s*brabant|platform zhz|zhw|rivierenland'


def plaats_uit_adres(adres):
    """Gemeente van de plaats van samenkomst. Squarespace geeft "straat, Plaats, PROV, postcode, Netherlands" of vrije tekst
    ("Limbostraat 4 Purmerend"). Geeft [] als er geen plaats in staat ("locatie volgt na aanmelding")."""
    delen = [d.strip() for d in adres.split(',') if d.strip()]
    k = norm(delen[1] if len(delen) >= 4 else re.sub(r'^.*\d+[a-z]?\s+', '', adres.strip(), flags=re.I))
    if k in PER_NAAM and len(PER_NAAM[k]) == 1:
        return PER_NAAM[k]
    if len(WOONPLAATS.get(k, ())) == 1:
        return list(WOONPLAATS[k])
    return []


def mama_vita(venster=365):
    """Regiogroepen uit de agenda: de sitemap heeft één url per bijeenkomst, met de datum erin. Per groep de laatste en de
    volgende bijeenkomst; alleen groepen met een volgende bijeenkomst komen in de lijst (de rest meldt het script). Naam,
    mailadres (regio@mamavita.nl) en plaats van samenkomst staan op de pagina's van de recentste bijeenkomsten."""
    vandaag = date.today().isoformat()
    grens = date.fromordinal(date.today().toordinal() - venster).isoformat()
    sitemap = haal('https://www.mamavita.nl/sitemap.xml')
    per_slug = {}
    for url, j, m, d, slug in re.findall(r'<loc>(https://www\.mamavita\.nl/agenda/(\d{4})/(\d{1,2})/(\d{1,2})/([^<]+))</loc>', sitemap):
        per_slug.setdefault(re.sub(r'-\d+$', '', slug), []).append((f'{j}-{int(m):02d}-{int(d):02d}', url))
    # Elke url-naam wordt een "stukje"; stukjes met hetzelfde mailadres, dezelfde gemeenten in de titel of hetzelfde adres
    # horen bij één groep ("Utrecht", "Utrecht/Nieuwegein", "Nieuwegein Utrecht"; "Zaandam" en "Zaanstad").
    stukjes = []
    for slug, bijeenkomsten in per_slug.items():
        bijeenkomsten.sort()
        datums = [d for d, _ in bijeenkomsten]
        if datums[-1] < grens or re.search(MAMA_VITA_NIET_REGIO, slug):
            continue
        titel, adres, mail = None, '', []
        for _, url in reversed(bijeenkomsten[-3:]):  # het mailadres staat niet op elke pagina
            p = haal(url)
            time.sleep(0.5)
            if titel is None:
                titel = html.unescape(re.search(r'class="eventitem-title">([^<]*)', p).group(1)).strip()
            loc = re.search(r'"location":(\{[^}]*\})', p)
            a = html.unescape(json.loads(loc.group(1)).get('address', '')).replace('\n', ', ').strip(' :,') if loc else ''
            if not adres and re.search(r'\d', a):
                adres = a
            mail = sorted({m.lower() for m in re.findall(r'[\w.-]+@mamavita\.nl', p)} - {'claudette@mamavita.nl', 'info@mamavita.nl'})
            if mail:
                break
        if not re.match(r'mama vita', titel, re.I) or re.search(MAMA_VITA_NIET_REGIO, titel, re.I):
            continue
        regio = re.sub(r'\s+', ' ', re.sub(r'^mama vita\s+(café\s+)?', '', titel, flags=re.I)).strip()
        weg = re.findall(MAMA_VITA_REGIO_WEG, regio, re.I)
        slugs, niet = koppel(re.sub(MAMA_VITA_REGIO_WEG, ' ', regio, flags=re.I))
        niet = list(dict.fromkeys(niet + [w.lower() for w in weg]))
        # De plaats van samenkomst telt mee, maar niet bij een eenmalig uitje (Utrecht/Nieuwegein ging een keer naar Veenendaal).
        hier = plaats_uit_adres(adres) if len(datums) > 1 else []
        sleutels = {f'mail:{m}' for m in mail} | ({'gem:' + ','.join(sorted(slugs))} if slugs else set()) \
            | ({'adres:' + norm(adres)} if adres else set())
        stukjes.append({'regio': regio, 'datums': datums, 'url': bijeenkomsten[-1][1], 'adres': adres, 'mail': mail,
                        'gemeenten': set(slugs) | set(hier), 'nietGekoppeld': niet, 'sleutels': sleutels})
    groepen = []
    for s in stukjes:  # samenvoegen (een stukje kan twee groepen verbinden)
        raak = [g for g in groepen if g['sleutels'] & s['sleutels']]
        g = dict(s)
        for r in raak:
            groepen.remove(r)
            # Naam en url van het stukje met de recentste bijeenkomst ("Utrecht Nieuwegein" wint van "Utrecht").
            nieuw, oud = (g, r) if g['datums'][-1] >= r['datums'][-1] else (r, g)
            g = nieuw | {'datums': sorted(g['datums'] + r['datums']), 'adres': nieuw['adres'] or oud['adres'],
                         'mail': list(dict.fromkeys(nieuw['mail'] + oud['mail'])), 'gemeenten': g['gemeenten'] | r['gemeenten'],
                         'nietGekoppeld': list(dict.fromkeys(g['nietGekoppeld'] + r['nietGekoppeld'])),
                         'sleutels': g['sleutels'] | r['sleutels']}
        groepen.append(g)
    uit = []
    for g in groepen:
        verleden = [d for d in g['datums'] if d < vandaag]
        komend = [d for d in g['datums'] if d >= vandaag]
        if not komend:  # besluit gebruiker 07-11-2026: alleen actieve groepen; zie docs/onderzoek/later-nakijken.md
            print(f"   Mama Vita {g['regio']}: geen volgende bijeenkomst (laatste {verleden[-1]}), niet opgenomen")
            continue
        uit.append({'naam': f"Mama Vita {g['regio']}", 'url': g['url'],
                    'werkgebied': g['regio'] + (f" (bijeenkomsten in {g['adres']})" if g['adres'] else ''),
                    'contact': g['mail'][0] if g['mail'] else '', 'laatste': verleden[-1] if verleden else '',
                    'volgende': komend[0], 'gemeenten': sorted(g['gemeenten']), 'nietGekoppeld': g['nietGekoppeld']})
    return sorted(uit, key=lambda l: l['naam'])


OPHALERS = {'home-start': home_start, 'buurtgezinnen': buurtgezinnen, 'steunouder': steunouder, 'mama-vita': mama_vita}


def laden():
    return json.load(open(PAD)) if os.path.exists(PAD) else {}


def ophalen():
    oud = laden()
    uit = {
        'toelichting': 'Gemaakt door scripts/onderzoek/netwerken.py ophalen. Locaties zijn kandidaten: controleer op de eigen site voordat '
                       'een initiatief op een gemeentepagina komt. "handmatig" vult de hoofdagent aan en blijft bij ophalen bewaard.',
        'opgehaald': date.today().isoformat(),
        'netwerken': {},
        'handmatig': oud.get('handmatig', []),
    }
    for id, ophaler in OPHALERS.items():
        locaties = ophaler()
        uit['netwerken'][id] = {k: v for k, v in NETWERKEN[id].items() if k not in ('herken',)} | {'locaties': locaties}
        gekoppeld = {s for l in locaties for s in l['gemeenten']}
        # Restjes ("Nieuw-West", "Haaren") naast gekoppelde gemeenten zijn meestal stadsdelen of oude gemeenten; alleen een
        # locatie zonder enige gemeente moet de hoofdagent zelf uitzoeken (ALIASSEN aanvullen).
        niet = [l['werkgebied'] for l in locaties if not l['gemeenten']]
        print(f"{NETWERKEN[id]['naam']}: {len(locaties)} locaties, {len(gekoppeld)} gemeenten"
              + (f"; aan geen gemeente gekoppeld: {'; '.join(niet)}" if niet else ''))
        time.sleep(1)
    json.dump(uit, open(PAD, 'w'), ensure_ascii=False, indent=2)
    open(PAD, 'a').write('\n')
    print(f'Geschreven: {PAD}')


# ---------- per gemeente ----------
def in_data(slug, herken, domeinen):
    """Staat het netwerk al bij de lokale initiatieven van deze gemeente (naam of website)?"""
    d = json.load(open(f'src/content/gemeenten/{slug}.json'))
    for i in d.get('lokaleInitiatieven') or []:
        tekst = ' '.join([i.get('naam', ''), i.get('url', ''), json.dumps(i.get('contact') or {})]).lower()
        if re.search(herken, tekst) or any(dom in tekst for dom in domeinen):
            return i['naam']
    return None


def kandidaten(slug, data):
    uit = []
    for id, n in data.get('netwerken', {}).items():
        for l in n['locaties']:
            if slug in l['gemeenten']:
                uit.append((n['naam'], l, in_data(slug, NETWERKEN[id]['herken'], n['domeinen'])))
    for h in data.get('handmatig', []):
        if slug in h['gemeenten']:
            uit.append((h['naam'], h, in_data(slug, h.get('herken', re.escape(h['naam'].lower())), h.get('domeinen', []))))
    return uit


def toon(slugs):
    data = laden()
    if not data:
        sys.exit(f'{PAD} ontbreekt; draai eerst: python3 scripts/onderzoek/netwerken.py ophalen')
    for slug in slugs:
        if slug not in GEM:
            print(f'== {slug}: onbekende gemeente')
            continue
        print(f'== {GEM[slug][0]} ({slug}), netwerken opgehaald {data.get("opgehaald")}')
        k = kandidaten(slug, data)
        if not k:
            print('   geen locatie van een landelijk netwerk gevonden')
        for netwerk, l, staat in k:
            print(f"   {'staat erin' if staat else 'ONTBREEKT '}  {l['naam']}" + (f'  (als "{staat}")' if staat else ''))
            print(f"               {l['url']}" + (f"  werkgebied: {l['werkgebied']}" if l.get('werkgebied') else ''))
            if l.get('laatste') or l.get('volgende'):
                print(f"               laatste bijeenkomst {l.get('laatste') or '-'}, volgende {l.get('volgende') or '-'}")


def overzicht():
    data = laden()
    if not data:
        sys.exit(f'{PAD} ontbreekt; draai eerst: python3 scripts/onderzoek/netwerken.py ophalen')
    print(f'Netwerken opgehaald {data.get("opgehaald")}')
    for id, n in data['netwerken'].items():
        slugs = sorted({s for l in n['locaties'] for s in l['gemeenten']})
        mist = [s for s in slugs if not in_data(s, NETWERKEN[id]['herken'], n['domeinen'])]
        print(f"{n['naam']}: {len(slugs)} gemeenten met een locatie, {len(mist)} daarvan missen het nog")
        print(f"   ontbreekt in: {', '.join(mist)}" if mist else '')
    for h in data.get('handmatig', []):
        mist = [s for s in h['gemeenten'] if not in_data(s, h.get('herken', re.escape(h['naam'].lower())), h.get('domeinen', []))]
        print(f"{h['naam']} (handmatig): {len(h['gemeenten'])} gemeenten, ontbreekt in: {', '.join(mist) or '-'}")


VOORTGANG = 'docs/onderzoek/initiatieven-ronde.md'


def volgende(n):
    """De n grootste gemeenten die nog niet in het voortgangsbestand van de initiatieven-ronde staan."""
    klaar = set()
    if os.path.exists(VOORTGANG):
        for regel in open(VOORTGANG):
            cellen = [c.strip() for c in regel.strip().strip('|').split('|')]
            if len(cellen) > 1 and cellen[0] not in ('Gemeente', '') and not set(cellen[0]) <= set('-'):
                klaar |= set(PER_NAAM.get(norm(cellen[0]), []))
    register = json.load(open('scripts/data/gemeenten-register.json'))['gemeenten']
    inwoners = {r['cbsCode']: r.get('inwoners') or 0 for r in register}
    code = {slug: json.load(open(f'src/content/gemeenten/{slug}.json'))['cbsCode'] for slug in GEM}
    rij = sorted((s for s in GEM if s not in klaar), key=lambda s: -inwoners.get(code[s], 0))
    print(f'{len(klaar)} gemeenten klaar, {len(rij)} te gaan. Volgende {n} (grootste eerst):')
    for s in rij[:n]:
        print(f'  {s}\t{GEM[s][0]}\t{inwoners.get(code[s], 0)} inwoners')


if __name__ == '__main__':
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        sys.exit(1)
    if args[0] == 'ophalen':
        ophalen()
    elif args[0] == 'overzicht':
        overzicht()
    elif args[0] == 'volgende':
        volgende(int(args[1]) if len(args) > 1 else 5)
    else:
        toon(args)
