/**
 * Stappen voor pagina's en onderdelen: bewaarde keuzes, koppen, links en knoppen, het menu, inklapbare onderdelen,
 * snelkoppelingen en de opmaak van genummerde stappen. Koppen kunnen zachte afbreekstreepjes bevatten (lib/afbreken.ts);
 * die worden bij het vergelijken weggelaten.
 */
import { expect, type Page } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { Given, When, Then } from './fixtures';
import { regex } from './algemeen';
import { gemeenteSlug, situatieId, vraagId, leeftijdId } from './inhoud';

/** Zichtbare koppen, zonder sectienummer (span.section-num, zoals "1" of "→") en zonder zachte afbreekstreepjes. */
const koppen = (page: Page, niveau?: number) =>
  page.locator(niveau ? `h${niveau}` : 'h1, h2, h3, h4').evaluateAll((hs) =>
    hs
      .filter((h) => (h as HTMLElement).offsetParent !== null)
      .map((h) => {
        const c = h.cloneNode(true) as HTMLElement;
        c.querySelectorAll('.section-num').forEach((n) => n.remove());
        return (c.textContent ?? '')
          .replace(/\u00ad/g, '')
          .replace(/\s+/g, ' ')
          .trim();
      }),
  );

// ---------- bewaarde keuzes ----------
Given('ik heb eerder gekozen voor de gemeente {string}', async ({ page }, gemeente: string) => {
  await page.goto('./');
  await page.evaluate((g) => localStorage.setItem('jr.gemeente', g), gemeenteSlug(gemeente));
});
Given('ik heb eerder de situatie {string} gekozen', async ({ page }, situatie: string) => {
  await page.goto('./');
  await page.evaluate((s) => localStorage.setItem('jr.situaties', s), situatieId(situatie));
});

Given('ik heb eerder de vraag {string} gekozen met leeftijd {string}', async ({ page }, vraag: string, leeftijd: string) => {
  await page.goto('./');
  await page.evaluate(
    ([k, l]) => {
      localStorage.setItem('jr.knelpunt', k);
      localStorage.setItem('jr.leeftijd', l);
    },
    [vraagId(vraag), leeftijdId(leeftijd)],
  );
});

// ---------- koppen, titels, secties ----------
Then('is de hoofdkop {string}', async ({ page }, tekst: string) => {
  await expect.poll(async () => (await koppen(page, 1))[0]).toBe(tekst);
});
Then('zie ik de kop {string}', async ({ page }, tekst: string) => {
  await expect.poll(async () => ((await koppen(page)).some((k) => k === tekst || k.startsWith(tekst)) ? 'ja' : (await koppen(page)).join(' | '))).toBe('ja');
});
Then('zie ik de kop {string} niet', async ({ page }, tekst: string) => {
  await expect.poll(async () => (await koppen(page)).some((k) => k === tekst || k.startsWith(tekst))).toBe(false);
});
Then('heeft de pagina de titel {string}', async ({ page }, titel: string) => {
  await expect(page).toHaveTitle(titel);
});
Then('staat de kop {string} tussen {string} en {string}', async ({ page }, kop: string, boven: string, onder: string) => {
  const echt = await koppen(page, 2);
  const plek = (k: string) => echt.findIndex((x) => x === k || x.startsWith(k));
  expect(plek(kop), `koppen: ${echt.join(' | ')}`).toBe(plek(boven) + 1);
  expect(plek(onder), `koppen: ${echt.join(' | ')}`).toBe(plek(kop) + 1);
});
Then('zie ik de koppen:', async ({ page }, tabel: DataTable) => {
  const echt = await koppen(page);
  for (const [k] of tabel.raw())
    expect(
      echt.some((x) => x === k || x.startsWith(k)),
      `kop "${k}" in ${echt.join(' | ')}`,
    ).toBe(true);
});

// ---------- links en knoppen ----------
Then('gaat de link {string} naar {string}', async ({ page }, naam: string, doel: string) => {
  const link = page.getByRole('link', { name: naam }).locator('visible=true').first();
  await expect(link).toHaveAttribute('href', new RegExp(regex(doel)));
});
// Het menu heeft ook een link "Hulpmiddelen"; deze stap kijkt alleen in het bovenste blok van de voorpagina.
Then('gaat de link {string} in de hero naar {string}', async ({ page }, naam: string, doel: string) => {
  const link = page.locator('.hero').getByRole('link', { name: naam, exact: true }).locator('visible=true').first();
  await expect(link).toHaveAttribute('href', new RegExp(`${regex(doel)}$`));
});
When('ik met de muis op de link {string} ga', async ({ page }, naam: string) => {
  await page.getByRole('link', { name: naam }).locator('visible=true').first().hover();
});
Then('is de tekst van de link {string} wit', async ({ page }, naam: string) => {
  await expect
    .poll(() =>
      page
        .getByRole('link', { name: naam })
        .locator('visible=true')
        .first()
        .evaluate((a) => getComputedStyle(a).color),
    )
    .toBe('rgb(255, 255, 255)');
});
Then('zie ik een belknop', async ({ page }) => {
  await expect(page.locator('a.btn.bel[href^="tel:"], a[href^="tel:"].btn').locator('visible=true').first()).toBeVisible();
});
Then('zie ik een link om {string} te bellen', async ({ page }, nummer: string) => {
  await expect(
    page
      .locator(`a[href="tel:${nummer.replace(/\s/g, '')}"]`)
      .locator('visible=true')
      .first(),
  ).toBeVisible();
});
Then('zie ik de knop {string}', async ({ page }, naam: string) => {
  await expect(page.getByRole('button', { name: naam }).locator('visible=true').first()).toBeVisible();
});
Then('zie ik de knop {string} niet', async ({ page }, naam: string) => {
  await expect(page.getByRole('button', { name: naam }).locator('visible=true')).toHaveCount(0);
});

// ---------- tabbladen (gemeentepagina: ingangen, rechten, lokale steun, geld) ----------
/** Tabblad met deze naam; een aantal erachter (lokale steun: "Voor elk gezin 4") hoort er niet bij. */
const tabblad = (page: Page, naam: string) =>
  page
    .getByRole('tab', { name: new RegExp(`^${regex(naam)}(\\s\\d+)?$`) })
    .locator('visible=true')
    .first();
Then('zie ik de tabbladen:', async ({ page }, tabel: DataTable) => {
  for (const [naam] of tabel.raw()) await expect(tabblad(page, naam), naam).toBeVisible();
});
Then('zie ik geen tabbladen', async ({ page }) => {
  await expect(page.getByRole('tab').locator('visible=true')).toHaveCount(0);
});
When('ik het tabblad {string} kies', async ({ page }, naam: string) => {
  await tabblad(page, naam).click();
});
Then('is het tabblad {string} gekozen', async ({ page }, naam: string) => {
  await expect(tabblad(page, naam)).toHaveAttribute('aria-selected', 'true');
});
Then('is het tabblad {string} niet gekozen', async ({ page }, naam: string) => {
  await expect(tabblad(page, naam)).toHaveAttribute('aria-selected', 'false');
});
/** Van de blokken onder dezelfde rij tabbladen staat alleen dat van dit tabblad in beeld (aria-controls wijst naar het blok). */
Then('staat alleen het tabblad {string} open', async ({ page }, naam: string) => {
  const t = tabblad(page, naam);
  const ids = await t
    .locator('xpath=..')
    .getByRole('tab')
    .evaluateAll((els) => els.map((e) => e.getAttribute('aria-controls')!));
  const eigen = await t.getAttribute('aria-controls');
  for (const id of ids) {
    const blok = page.locator(`[id="${id}"]`);
    if (id === eigen) await expect(blok, id).toBeVisible();
    else await expect(blok, id).toBeHidden();
  }
});

/** Een kaart met een voorbeeldbrief in het blok achter dit tabblad (Mijn overzicht: de brief bij die ingang). */
const briefInTabblad = async (page: Page, naam: string, titel: string) => {
  const id = await tabblad(page, naam).getAttribute('aria-controls');
  return page.locator(`[id="${id}"] [data-brief-kaart]`, { hasText: titel }).locator('visible=true');
};
Then('staat in het tabblad {string} de voorbeeldbrief {string}', async ({ page }, naam: string, titel: string) => {
  await expect(await briefInTabblad(page, naam, titel)).toHaveCount(1);
});
Then('staat in het tabblad {string} niet de voorbeeldbrief {string}', async ({ page }, naam: string, titel: string) => {
  await expect(await briefInTabblad(page, naam, titel)).toHaveCount(0);
});

/** Een link uit "Direct regelen" in het blok achter dit tabblad (Mijn overzicht). */
const linkInTabblad = async (page: Page, naam: string, link: string) => {
  const id = await tabblad(page, naam).getAttribute('aria-controls');
  return page.locator(`[id="${id}"] .tab-regelen`).getByRole('link', { name: link }).locator('visible=true');
};
Then('staat in het tabblad {string} de link {string}', async ({ page }, naam: string, link: string) => {
  await expect(await linkInTabblad(page, naam, link)).toHaveCount(1);
});
Then('staat in het tabblad {string} niet de link {string}', async ({ page }, naam: string, link: string) => {
  await expect(await linkInTabblad(page, naam, link)).toHaveCount(0);
});
/** Ook verborgen (achter een ander tabblad) telt mee: een link staat niet dubbel op de pagina. */
Then('staat de link {string} één keer op de pagina', async ({ page }, link: string) => {
  await expect(page.locator('main a', { hasText: link })).toHaveCount(1);
});
Then('staat er geen apart blok {string}', async ({ page }, kop: string) => {
  await expect(page.locator('[data-direct-regelen]', { has: page.locator('h3', { hasText: kop }) }).locator('visible=true')).toHaveCount(0);
});

/** Het blok achter het gekozen tabblad bevat het blok van de gekozen gemeente (gemeente-blokken, .route-gemeente). */
Then('staan in het gekozen tabblad de gegevens van de gemeente', async ({ page }) => {
  const id = await page.locator('[role="tab"][aria-selected="true"]').locator('visible=true').first().getAttribute('aria-controls');
  await expect(page.locator(`[id="${id}"] .route-gemeente`).locator('visible=true').first()).toBeVisible();
});
Then('staan alle routes op papier', async ({ page }) => {
  const routes = page.locator('section#routes .route');
  expect(await routes.count()).toBeGreaterThan(1);
  for (const r of await routes.all()) await expect(r).toBeVisible();
});

/** Een onderdeel (section met een h2) op een pagina als Landelijk. */
Then('heeft het onderdeel {string} geen tabbladen', async ({ page }, kop: string) => {
  const h2 = page.locator('section > h2', { hasText: kop });
  await expect(h2).toBeVisible();
  await expect(h2.locator('xpath=..').getByRole('tab').locator('visible=true')).toHaveCount(0);
});
Then('zie ik geen tabbladen onder {string}', async ({ page }, kop: string) => {
  await expect(
    page
      .locator('.gemeente-blok', { has: page.getByRole('heading', { name: kop, exact: true }) })
      .getByRole('tab')
      .locator('visible=true'),
  ).toHaveCount(0);
});
/** Blokken (.onderdeel) onder een kop als "Hierbij handig in Utrecht" (Mijn overzicht) die in beeld staan. */
const zichtbareOnderdelen = (page: Page, kop: string) =>
  page
    .locator('.gemeente-blok', { has: page.getByRole('heading', { name: kop, exact: true }) })
    .locator('.onderdeel')
    .locator('visible=true');
Then('staat onder {string} precies één blok in beeld', async ({ page }, kop: string) => {
  await expect(zichtbareOnderdelen(page, kop)).toHaveCount(1);
});
Then('staat onder {string} meer dan één blok in beeld', async ({ page }, kop: string) => {
  expect(await zichtbareOnderdelen(page, kop).count()).toBeGreaterThan(1);
});

// ---------- menu ----------
When('ik het menu open', async ({ page }) => {
  await page.locator('[data-menu-knop]').click();
});
Then('staat in het hoofdmenu:', async ({ page }, tabel: DataTable) => {
  const nav = page.locator('#hoofdnavigatie');
  for (const [naam] of tabel.raw()) await expect(nav.getByRole('link', { name: naam, exact: true })).toBeVisible();
});
Then('staat {string} niet in het hoofdmenu', async ({ page }, naam: string) => {
  await expect(page.locator('#hoofdnavigatie').getByRole('link', { name: naam, exact: true })).toHaveCount(0);
});
Then('is {string} in het hoofdmenu de huidige pagina', async ({ page }, naam: string) => {
  await expect(page.locator('#hoofdnavigatie').getByRole('link', { name: naam, exact: true })).toHaveAttribute('aria-current', 'page');
});
Then('is het menu dicht', async ({ page }) => {
  await expect(page.locator('[data-menu-knop]')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#hoofdnavigatie')).toBeHidden();
});

// ---------- inklapbare onderdelen ----------
When('ik het onderdeel {string} open', async ({ page }, tekst: string) => {
  await page.locator('summary', { hasText: tekst }).locator('visible=true').first().click();
});
Then('staat het onderdeel {string} open', async ({ page }, tekst: string) => {
  await expect(page.locator('details', { has: page.locator('summary', { hasText: tekst }) }).first()).toHaveAttribute('open', '');
});

Then('is het onderdeel {string} dicht', async ({ page }, tekst: string) => {
  await expect(
    page
      .locator('details', { has: page.locator('summary', { hasText: tekst }) })
      .locator('visible=true')
      .first(),
  ).not.toHaveAttribute('open', '');
});

// Opmaak van genummerde stappen (Mijn overzicht): lijn tussen de stappen, geen verbindingslijn, geen lijn tussen vervolgstappen.
const stapStijl = (page: Page, selector: string) =>
  page
    .locator(selector)
    .evaluateAll((lis) =>
      lis
        .filter((li) => (li as HTMLElement).offsetParent !== null)
        .map((li) => ({ boven: getComputedStyle(li).borderTopStyle, lijn: getComputedStyle(li, '::after').content })),
    );

Then('staat tussen de genummerde stappen een lichte lijn', async ({ page }) => {
  // Alle stappen na stap 1, ook stap 2 (die staat in een eigen lijst, onder het contact).
  const s = await stapStijl(page, '[data-knelpunt-blok]:not([hidden]) ol[data-aanvraag-stappen] > li');
  expect(s.length).toBeGreaterThan(0);
  s.forEach((x) => expect(x.boven).toBe('solid'));
});

Then('staat er geen verticale lijn tussen de genummerde stappen', async ({ page }) => {
  const s = await stapStijl(page, '[data-knelpunt-blok]:not([hidden]) ol[data-aanvraag-stappen] > li');
  s.forEach((x) => expect(x.lijn).toBe('none'));
});

Then('heeft de eerste zichtbare stap geen lijn erboven', async ({ page }) => {
  const s = await page.locator('[data-knelpunt-blok]:not([hidden]) ol.steps > li').evaluateAll((lis) => {
    const li = lis.find((l) => (l as HTMLElement).offsetParent !== null);
    return li ? getComputedStyle(li).borderTopStyle : 'geen stap';
  });
  expect(s).toBe('none');
});

Then('staat tussen de vervolgstappen geen lijn', async ({ page }) => {
  const s = await stapStijl(page, '[data-knelpunt-blok]:not([hidden]) ol.steps-sub > li + li');
  expect(s.length).toBeGreaterThan(0);
  s.forEach((x) => expect(x.boven).toBe('none'));
});

/** Tegels in de lijst met gemeenten: geen "Bijgewerkt …" (de voettekst noemt "bijgewerkt" wel, daarom alleen de tegels). */
Then('noemen de tegels van de gemeenten geen datum', async ({ page }) => {
  await expect(page.locator('a.card.link').first()).toBeVisible();
  await expect(page.locator('a.card.link', { hasText: 'Bijgewerkt' })).toHaveCount(0);
});

/** Een kaart is één grote link (kop, tekst en pijl); de naam van de link is de hele kaart, daarom op de kop. */
When('ik de kaart {string} open', async ({ page }, kop: string) => {
  await page
    .locator('a.card', { has: page.locator('h3', { hasText: kop }) })
    .locator('visible=true')
    .first()
    .click();
});

/** Snelkoppelingen bovenaan een pagina (nav.toc, "Snel naar"). */
Then('staat bovenaan de snelkoppeling {string} naar {string}', async ({ page }, naam: string, anker: string) => {
  const link = page.locator('nav.toc').getByRole('link', { name: naam, exact: true });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', new RegExp(`${anker}$`));
});
/** Zoals "gaat de link … naar …", maar alleen een link met precies deze tekst ("Trauma", niet "Traumagerichte therapie"). */
Then('gaat de link met precies de tekst {string} naar {string}', async ({ page }, naam: string, doel: string) => {
  const link = page.getByRole('link', { name: naam, exact: true }).locator('visible=true').first();
  // Het adres waar de link echt naartoe gaat (ook bij een relatief adres als "../trauma/").
  expect(await link.evaluate((a) => (a as HTMLAnchorElement).href)).toMatch(new RegExp(`${regex(doel)}$`));
});
/** Elke kop van dit niveau in de inhoud heeft een id (anker); de zoekfunctie (Pagefind) linkt alleen naar koppen met een anker. */
Then('heeft elke kop {word} in de inhoud een anker', async ({ page }, kop: string) => {
  const zonder = await page
    .locator(`main ${kop}`)
    .evaluateAll((hs) => hs.filter((h) => !h.id && !h.closest('[data-pagefind-ignore]')).map((h) => h.textContent?.trim()));
  expect(zonder, 'koppen zonder anker').toEqual([]);
});
/** Snelkoppelingen naar een plek op de pagina (inhoudsopgave, zijnavigatie) wijzen naar een kop, niet naar een blok (behalve blokken buiten de zoekindex). */
Then('wijzen de snelkoppelingen op de pagina naar koppen', async ({ page }) => {
  const fout = await page.locator('nav a[href^="#"]').evaluateAll((as) =>
    as
      .map((a) => a.getAttribute('href')!.slice(1))
      .filter((id) => {
        const doel = document.getElementById(id);
        // Blokken die niet in de zoekindex staan (zoals de bronnen) mogen een anker op het blok houden.
        return id && !!doel && !/^H[1-6]$/.test(doel.tagName) && !doel.closest('[data-pagefind-ignore]');
      }),
  );
  expect(fout, 'snelkoppelingen naar een blok').toEqual([]);
});

Given('het scherm is {int} pixels breed', async ({ page }, breedte: number) => {
  await page.setViewportSize({ width: breedte, height: 700 });
});

const knopEnVergrootglas = async (page: Page, naam: string) => ({
  knop: (await page.locator('.site-header').getByRole('button', { name: naam, exact: true }).boundingBox())!,
  zoek: (await page.locator('.site-header [data-zoek-knop]').boundingBox())!,
  breedte: page.viewportSize()!.width,
});

Then('staat de knop {string} links naast het vergrootglas', async ({ page }, naam: string) => {
  const { knop, zoek, breedte } = await knopEnVergrootglas(page, naam);
  expect(Math.abs(knop.y + knop.height / 2 - (zoek.y + zoek.height / 2))).toBeLessThan(4);
  expect(knop.x + knop.width).toBeLessThan(zoek.x + 1);
  // Het vergrootglas staat rechts, vlak bij de rand (binnen de marge van de kop).
  expect(breedte - (zoek.x + zoek.width)).toBeLessThan(28);
});

Then('staat de knop {string} rechts onder het vergrootglas', async ({ page }, naam: string) => {
  const { knop, zoek, breedte } = await knopEnVergrootglas(page, naam);
  expect(knop.y).toBeGreaterThan(zoek.y + zoek.height - 1);
  expect(breedte - (knop.x + knop.width)).toBeLessThan(28);
  expect(breedte - (zoek.x + zoek.width)).toBeLessThan(28);
});

/** De lead onder de hoofdkop van een situatie: tel de zinnen (een punt, vraagteken of uitroepteken aan het eind van een woord). */
Then('heeft de inleiding onder de hoofdkop hooguit {int} zinnen', async ({ page }, max: number) => {
  const tekst = (await page.locator('.page-head .lead').innerText()).trim();
  const zinnen = tekst.split(/(?<=[.!?])\s+/).filter(Boolean);
  expect(zinnen.length, tekst).toBeLessThanOrEqual(max);
});
Then('staat onder {string} vóór de routes {string}', async ({ page }, kop: string, tekst: string) => {
  const sectie = page.locator('section', { has: page.getByRole('heading', { name: kop }) });
  const inleiding = sectie.locator('[data-route-inleiding]');
  await expect(inleiding).toContainText(tekst);
  const voorRoute = await inleiding.evaluate((el) => {
    const route = el.parentElement!.querySelector('.route');
    return !!route && !!(el.compareDocumentPosition(route) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(voorRoute).toBe(true);
});

/** Op de pagina Situaties: een groep is een section met een kop en daaronder de tegels. */
const groep = (page: Page, kop: string) => page.locator('section', { has: page.getByRole('heading', { level: 2, name: kop, exact: true }) });
Then('staat de tegel {string} onder de kop {string}', async ({ page }, tegel: string, kop: string) => {
  await expect(groep(page, kop).getByRole('heading', { level: 3, name: tegel, exact: true })).toBeVisible();
});
Then('staat onder de kop {string} eerst de tegel {string}', async ({ page }, kop: string, tegel: string) => {
  await expect(groep(page, kop).getByRole('heading', { level: 3 }).first()).toHaveText(tegel);
});

// ---------- routekaart op de voorpagina ----------
/** De zichtbare haltes van één weg (data-baan, zoals "Jeugdhulp"), in volgorde. Een halte kan bij twee wegen horen. */
const routestappen = (page: Page, naam: string) => page.locator(`[data-routekaart] [data-baan~="${naam}"]`).locator('visible=true');
const routekaart = (page: Page) => page.locator('[data-routekaart]');
/** Tekst zonder zachte afbreekstreepjes (lange woorden breken op de telefoon af). */
const zonderAfbreek = (t: string) => t.replace(/\u00ad/g, '').trim();

Then('staan in de routekaart {string} de stappen:', async ({ page }, naam: string, tabel: DataTable) => {
  await expect(routestappen(page, naam).first()).toBeVisible();
  const echt = await routestappen(page, naam).locator(':scope > strong').allTextContents();
  expect(echt.map(zonderAfbreek)).toEqual(tabel.raw().map(([s]) => s));
});
Then('staat in de routekaart {string} de tekst {string}', async ({ page }, naam: string, tekst: string) => {
  await expect(
    routestappen(page, naam)
      .filter({ hasText: new RegExp(regex(tekst), 'i') })
      .first(),
  ).toBeVisible();
});
// Op het scherm een vlaggetje met de tekst; "Start:" staat er alleen voor schermlezers.
Then('staat bij de routekaart {string} met een startvlag wie start: {string}', async ({ page }, naam: string, tekst: string) => {
  const kop = routekaart(page)
    .locator('.rk-naam')
    .filter({ has: page.getByRole('heading', { name: naam, exact: true }) });
  const start = kop.locator('.rk-start');
  await expect(start).toBeVisible();
  await expect(start.locator('svg')).toBeVisible();
  await expect(start.locator('.sr-only')).toHaveText('Start:');
  await expect(start).toHaveText(`Start: ${tekst}`);
});
Then('wijst elke verbinding in de routekaart met een pijlpunt in de richting van het verzoek', async ({ page }) => {
  const bogen = routekaart(page).locator('svg.rk-tekening').locator('visible=true').locator('path.rk-boog');
  await expect(bogen).toHaveCount(3);
  for (const boog of await bogen.all()) await expect(boog).toHaveAttribute('marker-end', /url\(#rk-pijl-/);
});
Then('staat in de routekaart de verbinding {string}', async ({ page }, tekst: string) => {
  await expect(routekaart(page).locator('[data-verbinding]').getByText(tekst, { exact: true }).locator('visible=true')).toBeVisible();
});
Then('staat {string} één keer in beeld', async ({ page }, tekst: string) => {
  const teksten = await routekaart(page).locator('strong').locator('visible=true').allTextContents();
  expect(teksten.map(zonderAfbreek).filter((t) => t === tekst)).toHaveLength(1);
});
Then('staan de haltes van de routekaart {string} van links naar rechts', async ({ page }, naam: string) => {
  await expect(routestappen(page, naam).first()).toBeVisible();
  // Het midden van elke halte (de tekst staat soms links of rechts van het punt, maar het midden schuift altijd op).
  const x = await routestappen(page, naam).evaluateAll((el) => el.map((e) => e.getBoundingClientRect()).map((r) => r.left + r.width / 2));
  for (let i = 1; i < x.length; i++) expect(x[i], `halte ${i + 1} rechts van halte ${i}`).toBeGreaterThan(x[i - 1]);
});
/** Waar de namen van de wegen staan ten opzichte van de lijnen (de tekening). */
const namenEnTekening = async (page: Page) => {
  const tekening = (await routekaart(page).locator('svg.rk-tekening').locator('visible=true').boundingBox())!;
  const namen = await routekaart(page)
    .locator('.rk-naam')
    .evaluateAll((el) => el.map((e) => e.getBoundingClientRect()).map((r) => ({ rechts: r.right, onder: r.bottom })));
  expect(namen).toHaveLength(3);
  return { tekening, namen };
};
Then('staan de namen van de wegen links naast de routekaart', async ({ page }) => {
  const lijnen = await routekaart(page).locator('svg path.rk-lijn').locator('visible=true').first().boundingBox();
  const { namen } = await namenEnTekening(page);
  for (const n of namen) expect(n.rechts).toBeLessThanOrEqual(lijnen!.x);
});
Then('staan de namen van de wegen boven de routekaart', async ({ page }) => {
  const { tekening, namen } = await namenEnTekening(page);
  for (const n of namen) expect(n.onder).toBeLessThanOrEqual(tekening.y);
});
Then('is de routekaart hooguit {int} pixels hoog', async ({ page }, max: number) => {
  const kaart = (await routekaart(page).boundingBox())!;
  expect(kaart.height).toBeLessThanOrEqual(max);
});
