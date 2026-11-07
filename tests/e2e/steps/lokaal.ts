/**
 * Stappen voor "Lokale steun" op de gemeentepagina: bij veel initiatieven staan die voor elk gezin als kaart open en de rest
 * per situatie ingeklapt; bij weinig staan ze allemaal als kaart (gemeenten/[slug].astro, LOKAAL_INKLAPPEN_VANAF). Op papier staat alles.
 * Op een situatiepagina staat na het kiezen van de gemeente de lokale steun bij die situatie (template situatie-lokaal).
 */
import { expect, type Page } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { gemeenteMetInitiatieven, gemeenteNaam, lokaleInitiatieven, lokaleSteunBijSituatie } from './inhoud';

let slug = '';
const sectie = (page: Page) => page.locator('section:has(> h2#lokaal)');
const groepen = (page: Page) => sectie(page).locator('details.lokaal-groep');

Given('ik open de pagina van een gemeente met meer dan zes lokale initiatieven', async ({ page }) => {
  slug = gemeenteMetInitiatieven((n) => n > 6);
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
Then('staat elk ander initiatief in een ingeklapte groep onder {string}', async ({ page }, kop: string) => {
  await expect(sectie(page).getByRole('heading', { name: kop, exact: true })).toBeVisible();
  const n = await groepen(page).count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) await expect(groepen(page).nth(i)).not.toHaveAttribute('open', '');
  const ingeklapt = await groepen(page).locator('li strong').allTextContents();
  for (const x of lokaleInitiatieven(slug).filter((i) => !i.voorIedereen)) expect(ingeklapt).toContain(x.naam);
});
Then('noemt elke groep het aantal initiatieven erin', async ({ page }) => {
  for (const g of await groepen(page).all()) {
    const n = await g.locator('li').count();
    await expect(g.locator('summary')).toHaveText(new RegExp(`\\(${n}\\)$`));
  }
});
When('ik de eerste groep met lokale steun open', async ({ page }) => {
  await groepen(page).first().locator('summary').click();
});
Then('zie ik de initiatieven in die groep', async ({ page }) => {
  const items = groepen(page).first().locator('li');
  expect(await items.count()).toBeGreaterThan(0);
  for (const li of await items.all()) await expect(li).toBeVisible();
});

Then('staan alle lokale initiatieven als kaart', async ({ page }) => {
  await expect(sectie(page).locator('.card h3')).toHaveText(lokaleInitiatieven(slug).map((i) => i.naam));
  await expect(groepen(page)).toHaveCount(0);
});

Then('staan alle lokale initiatieven van die gemeente op papier', async ({ page }) => {
  for (const i of lokaleInitiatieven(slug)) await expect(sectie(page).getByText(i.naam, { exact: true }).first()).toBeVisible();
});

// ---------- situatiepagina ----------
let paar = { slug: '', situatie: '', namen: [] as string[] };
const lokaalOpSituatie = (page: Page) => page.locator('section#hulp [data-situatie-lokaal]');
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
  await expect(lokaalOpSituatie(page).locator('visible=true')).toHaveCount(0);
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
