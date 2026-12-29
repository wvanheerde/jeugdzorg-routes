/**
 * Stappen voor "Lokale steun" op de gemeentepagina: bij veel initiatieven staan die voor elk gezin als kaart onder het eerste tabblad en
 * staat de rest onder het tabblad "Bij een situatie", per situatie te kiezen in een keuzelijst; bij weinig staan ze allemaal als kaart (gemeenten/[slug].astro, LOKAAL_INKLAPPEN_VANAF). Op papier staat alles.
 * Op een situatiepagina staat na het kiezen van de gemeente de lokale steun bij die situatie (template situatie-lokaal).
 */
import { expect, type Page } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { gemeenteMetInitiatieven, gemeenteNaam, lokaleInitiatieven, lokaleSteunBijSituatie } from './inhoud';

let slug = '';
const sectie = (page: Page) => page.locator('section:has(> h2#lokaal)');
const groepen = (page: Page) => sectie(page).locator('[data-lokaal-groep]');

Given('ik open de pagina van een gemeente met meer dan zes lokale initiatieven, ook voor elk gezin', async ({ page }) => {
  slug = gemeenteMetInitiatieven((n, lijst) => n > 6 && lijst.some((i) => i.voorIedereen) && lijst.some((i) => !i.voorIedereen));
  await page.goto(`gemeenten/${slug}/`);
});
Given('ik open de pagina van een gemeente met hooguit zes lokale initiatieven', async ({ page }) => {
  slug = gemeenteMetInitiatieven((n) => n <= 6);
  await page.goto(`gemeenten/${slug}/`);
});

Then('staan de initiatieven voor elk gezin als kaart onder {string}', async ({ page }, kop: string) => {
  const blok = sectie(page).locator('[data-lokaal-iedereen]');
  await expect(blok.locator('h3').first()).toHaveText(kop);
  const namen = lokaleInitiatieven(slug)
    .filter((i) => i.voorIedereen)
    .map((i) => i.naam);
  await expect(blok.locator('.card h4')).toHaveText(namen);
});
/** Keuzelijst met de situaties; elke optie hoort bij een groep (data-situatie = value). */
const keuze = (page: Page, naam: string) => sectie(page).getByLabel(naam, { exact: true });
let gekozen = '';
Then('staat in de keuzelijst {string} elke situatie met lokale steun, met het aantal initiatieven erin', async ({ page }, naam: string) => {
  const opties = await keuze(page, naam)
    .locator('option')
    .evaluateAll((els) => els.map((e) => ({ v: (e as HTMLOptionElement).value, t: e.textContent! })));
  expect(opties.length).toBeGreaterThan(0);
  await expect(groepen(page)).toHaveCount(opties.length);
  const inGroepen: string[] = [];
  for (const o of opties) {
    const namen = await sectie(page).locator(`[data-lokaal-groep][data-situatie="${o.v}"] .card h4`).allTextContents();
    inGroepen.push(...namen);
    expect(o.t).toMatch(new RegExp(`\\(${namen.length}\\)$`));
  }
  for (const x of lokaleInitiatieven(slug).filter((i) => !i.voorIedereen)) expect(inGroepen).toContain(x.naam);
});
When('ik in de keuzelijst {string} de laatste situatie kies', async ({ page }, naam: string) => {
  const laatste = await keuze(page, naam).locator('option').last().getAttribute('value');
  await keuze(page, naam).selectOption(laatste!);
});
When('ik eerder de laatste situatie met lokale steun in die gemeente koos', async ({ page }) => {
  gekozen = (await sectie(page).locator('[data-lokaal-groep]').last().getAttribute('data-situatie'))!;
  await page.evaluate((s) => localStorage.setItem('jr.situaties', s), gekozen);
  await page.reload();
});
Then('is in de keuzelijst {string} die situatie gekozen', async ({ page }, naam: string) => {
  await expect(keuze(page, naam)).toHaveValue(gekozen);
});
Then('staan alleen de initiatieven van de gekozen situatie in beeld', async ({ page }) => {
  const v = await keuze(page, 'Situatie').inputValue();
  const namen = await sectie(page).locator(`[data-lokaal-groep][data-situatie="${v}"] .card h4`).allTextContents();
  expect(namen.length).toBeGreaterThan(0);
  await expect(sectie(page).locator('.card h3, .card h4').locator('visible=true')).toHaveText(namen);
});

Then('staan alle lokale initiatieven als kaart', async ({ page }) => {
  await expect(sectie(page).locator('.card h3')).toHaveText(lokaleInitiatieven(slug).map((i) => i.naam));
  await expect(groepen(page)).toHaveCount(0);
  await expect(sectie(page).getByRole('tab')).toHaveCount(0);
});

Then('staan alle lokale initiatieven van die gemeente op papier', async ({ page }) => {
  for (const i of lokaleInitiatieven(slug)) await expect(sectie(page).getByText(i.naam, { exact: true }).first()).toBeVisible();
});

// ---------- situatiepagina ----------
let paar = { slug: '', situatie: '', namen: [] as string[] };
/** Lokale steun bovenaan "Welke hulp bestaat er?": op een situatiepagina (situatie-lokaal) en in Mijn overzicht (overzicht-lokaal). */
const lokaalOpSituatie = (page: Page) => page.locator('section#hulp :is([data-situatie-lokaal], [data-lokaal-wrap])').locator('visible=true').first();
Given('ik open de pagina van een situatie met lokale steun in een gemeente', async ({ page }) => {
  paar = lokaleSteunBijSituatie(true);
  await page.goto(`situaties/${paar.situatie}/`);
});
Given('ik open de pagina van een situatie zonder lokale steun in een gemeente', async ({ page }) => {
  paar = lokaleSteunBijSituatie(false);
  await page.goto(`situaties/${paar.situatie}/`);
});
When('ik die gemeente kies', async ({ page }) => {
  await page
    .locator('select[data-gemeente-keuze]')
    .locator('visible=true')
    .first()
    .selectOption({ label: gemeenteNaam(paar.slug) });
  await expect(page.getByText(`In ${gemeenteNaam(paar.slug)}:`).first()).toBeVisible();
});
Then('staat onder {string} de lokale steun van die gemeente bij deze situatie', async ({ page }, kop: string) => {
  await expect(page.locator('section#hulp h2')).toContainText(kop);
  const blok = lokaalOpSituatie(page);
  await expect(blok.locator('h3')).toHaveText(`Lokale steun in ${gemeenteNaam(paar.slug)}`);
  await expect(blok.locator('li:visible strong')).toHaveText(paar.namen);
});
Then('staat de lokale steun boven de kaarten met soorten hulp', async ({ page }) => {
  const lokaal = await lokaalOpSituatie(page).boundingBox();
  const kaarten = await page.locator('section#hulp .grid').first().boundingBox();
  expect(lokaal!.y + lokaal!.height).toBeLessThanOrEqual(kaarten!.y);
});
Then('staat de kop {string} tussen de lokale steun en de kaarten met soorten hulp', async ({ page }, kop: string) => {
  const kopje = page.locator('section#hulp h3', { hasText: kop });
  await expect(kopje).toBeVisible();
  const lokaal = await lokaalOpSituatie(page).boundingBox();
  const k = await kopje.boundingBox();
  const kaarten = await page.locator('section#hulp .grid').first().boundingBox();
  expect(lokaal!.y + lokaal!.height).toBeLessThanOrEqual(k!.y);
  expect(k!.y + k!.height).toBeLessThanOrEqual(kaarten!.y);
});
Then('staat er geen lokale steun van die gemeente bij andere situaties', async ({ page }) => {
  await expect(lokaalOpSituatie(page).locator('li:visible')).toHaveCount(paar.namen.length);
});
Then('staat er geen lokale steun onder de soorten hulp', async ({ page }) => {
  await expect(page.locator('section#hulp :is([data-situatie-lokaal], [data-lokaal-wrap])').locator('visible=true')).toHaveCount(0);
});

// ---------- Mijn overzicht ----------
/** Een blok in "Welke hulp bestaat er?" met deze kop (zoals "Wat helpt vaak bij slaapproblemen"). */
let blokKop = '';
const hulpBlok = (page: Page, kop: string) =>
  page.locator('section#hulp [data-wat-helpt]', { has: page.locator('h3', { hasText: kop }) }).locator('visible=true');
Then('staat onder {string} het blok {string}', async ({ page }, sectie: string, kop: string) => {
  await expect(page.locator('section#hulp h2')).toContainText(sectie);
  await expect(hulpBlok(page, kop)).toHaveCount(1);
  blokKop = kop;
});
Then('staat in dat blok {string}', async ({ page }, tekst: string) => {
  await expect(hulpBlok(page, blokKop)).toContainText(tekst);
});
Then('staat het blok {string} boven de kaarten met soorten hulp', async ({ page }, kop: string) => {
  const blok = await hulpBlok(page, kop).boundingBox();
  const kaarten = await page.locator('section#hulp .grid').first().boundingBox();
  expect(blok!.y + blok!.height).toBeLessThanOrEqual(kaarten!.y);
});
Then('staat onder {string} de lokale steun van {string}', async ({ page }, kop: string, gemeente: string) => {
  await expect(page.locator('section#hulp h2')).toContainText(kop);
  await expect(lokaalOpSituatie(page).locator('h3')).toHaveText(`Lokale steun in ${gemeente}`);
  await expect(lokaalOpSituatie(page).locator('li:visible').first()).toBeVisible();
});
Then('staat onder {string} geen lokale steun', async ({ page }, kop: string) => {
  const h2 = page.locator('section > h2', { hasText: kop });
  await expect(h2).toBeVisible();
  const sectie = h2.locator('xpath=..');
  await expect(sectie.locator('[data-lokaal-wrap]').locator('visible=true')).toHaveCount(0);
});

const HULPSOORT_ID: Record<string, string> = { 'Opvoed- en opgroeiondersteuning': 'opvoedondersteuning' };
const verwijzing = (page: Page) => page.locator('section#hulp [data-lokaal-verwijzing]');
Given('ik open de pagina van een situatie met de kaart {string} en lokale steun in een gemeente', async ({ page }, kaart: string) => {
  paar = lokaleSteunBijSituatie(true, HULPSOORT_ID[kaart]);
  await page.goto(`situaties/${paar.situatie}/`);
});
Then('wijst de kaart {string} naar de lokale steun hierboven', async ({ page }, kaart: string) => {
  const v = verwijzing(page);
  await expect(v).toHaveText(
    paar.namen.length === 1
      ? 'Hierboven staat een laagdrempelig lokaal initiatief dat past bij deze situatie.'
      : 'Hierboven staan enkele laagdrempelige lokale initiatieven die passen bij deze situatie.',
  );
  const titel = await v.locator('xpath=ancestor::*[contains(@class,"card")][1]//h3').innerText();
  expect(titel.replace(/\u00ad/g, '').replace(/\s+/g, ' ')).toBe(kaart);
});
Then('noemt geen kaart lokale steun hierboven', async ({ page }) => {
  await expect(verwijzing(page).locator('visible=true')).toHaveCount(0);
});
