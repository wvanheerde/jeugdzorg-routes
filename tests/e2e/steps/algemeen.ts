/** Algemene stappen: datum, pagina's openen, kiezen, typen, tekst en url controleren. */
import { expect, type Page } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { vraagId, situatieId, gemeenteSlug, leeftijdId } from './inhoud';

const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
/** "18 oktober 2026" → Date (10.00 uur, Nederlandse tijd). */
export const leesNlDatum = (s: string) => {
  const m = /^(\d{1,2}) (\w+) (\d{4})$/.exec(s.trim());
  if (!m || !MAANDEN.includes(m[2])) throw new Error(`Schrijf de datum als "18 oktober 2026", niet "${s}"`);
  return new Date(+m[3], MAANDEN.indexOf(m[2]), +m[1], 10);
};

// "Gegeven het is 18 oktober 2026" (zonder aanhalingstekens, zoals je het zegt).
Given('het is {int} {word} {int}', async ({ page }, dag: number, maand: string, jaar: number) => {
  await page.clock.setFixedTime(leesNlDatum(`${dag} ${maand} ${jaar}`));
});

Given('ik open de voorpagina', async ({ page }) => {
  await page.goto('./');
});

Given('ik open de pagina {string}', async ({ page }, pad: string) => {
  await page.goto(pad.replace(/^\//, ''));
});

const openOverzicht = (page: Page, delen: Record<string, string | undefined>) => {
  const q = new URLSearchParams(Object.entries(delen).filter(([, v]) => v) as [string, string][]);
  return page.goto(`overzicht/?${q}`);
};
Given('ik open het overzicht voor {string} in {string}', async ({ page }, vraag: string, gemeente: string) => {
  await openOverzicht(page, { k: vraagId(vraag), gemeente: gemeenteSlug(gemeente) });
});
Given('ik open het overzicht voor {string} in {string} met de situatie {string}', async ({ page }, vraag: string, gemeente: string, situatie: string) => {
  await openOverzicht(page, { k: vraagId(vraag), gemeente: gemeenteSlug(gemeente), s: situatieId(situatie) });
});
/** Twee situaties, in de volgorde waarin de ouder ze koos (die volgorde mag het overzicht niet veranderen). */
Given(
  'ik open het overzicht voor {string} in {string} met de situaties {string} en {string}',
  async ({ page }, vraag: string, gemeente: string, s1: string, s2: string) => {
    await openOverzicht(page, { k: vraagId(vraag), gemeente: gemeenteSlug(gemeente), s: [s1, s2].map(situatieId).join(',') });
  },
);
Given(
  'ik open het overzicht voor {string} in {string} met de situaties {string} en {string} en leeftijd {string}',
  async ({ page }, vraag: string, gemeente: string, s1: string, s2: string, leeftijd: string) => {
    await openOverzicht(page, { k: vraagId(vraag), gemeente: gemeenteSlug(gemeente), s: [s1, s2].map(situatieId).join(','), l: leeftijdId(leeftijd) });
  },
);
/** Zonder gemeente: voor vragen die ook zonder gemeente iets tonen (zoals extra kosten), als het gedrag niet van de gemeente mag afhangen. */
Given('ik open het overzicht voor {string} zonder gemeente', async ({ page }, vraag: string) => {
  await openOverzicht(page, { k: vraagId(vraag) });
});
Given('ik open het overzicht voor {string} zonder gemeente met leeftijd {string}', async ({ page }, vraag: string, leeftijd: string) => {
  await openOverzicht(page, { k: vraagId(vraag), l: leeftijdId(leeftijd) });
});
Given('ik open het overzicht voor {string} in {string} met leeftijd {string}', async ({ page }, vraag: string, gemeente: string, leeftijd: string) => {
  await openOverzicht(page, { k: vraagId(vraag), gemeente: gemeenteSlug(gemeente), l: leeftijdId(leeftijd) });
});
Given(
  'ik open het overzicht voor {string} in {string} met de situatie {string} en leeftijd {string}',
  async ({ page }, vraag: string, gemeente: string, situatie: string, leeftijd: string) => {
    await openOverzicht(page, { k: vraagId(vraag), gemeente: gemeenteSlug(gemeente), s: situatieId(situatie), l: leeftijdId(leeftijd) });
  },
);

/** Zichtbare knop met precies deze naam (keuzeknoppen, "Aanpassen", "Wissen" …). Een aangezette keuzeknop heeft een vinkje
 *  ervoor (CSS ::before, telt mee in de toegankelijke naam): "✓ Begeleiding of dagbesteding". */
export const regex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Tekst zonder zachte afbreekstreepjes (lib/afbreken.ts) en met enkele spaties. */
export const schoon = (s: string) =>
  s
    .replace(/\u00ad/g, '')
    .replace(/\s+/g, ' ')
    .trim();
export const knop = (page: Page, naam: string) =>
  page
    .getByRole('button', { name: new RegExp(`^(✓ )?${regex(naam)}$`) })
    .locator('visible=true')
    .first();

When('ik kies {string}', async ({ page }, naam: string) => {
  await knop(page, naam).click();
});

When('ik klik op {string}', async ({ page }, naam: string) => {
  await page
    .getByRole('link', { name: naam, exact: true })
    .or(page.getByRole('button', { name: naam, exact: true }))
    .locator('visible=true')
    .first()
    .click();
});

When('ik {string} typ in {string}', async ({ page }, tekst: string, veld: string) => {
  const v = page.getByLabel(veld, { exact: true }).locator('visible=true').first();
  await v.click();
  await v.pressSequentially(tekst, { delay: 20 });
});

When('ik op {string} druk', async ({ page }, toets: string) => {
  const TOETS: Record<string, string> = {
    'pijl omlaag': 'ArrowDown',
    'pijl omhoog': 'ArrowUp',
    'pijl rechts': 'ArrowRight',
    'pijl links': 'ArrowLeft',
    Enter: 'Enter',
    Escape: 'Escape',
    Tab: 'Tab',
  };
  await page.keyboard.press(TOETS[toets] ?? toets);
});

When('ik de pagina opnieuw open', async ({ page }) => {
  await page.goto(page.url());
});

/** Opnieuw openen zonder de antwoorden van de verdieping in de url: dan gelden de bewaarde antwoorden (localStorage). */
When('ik het overzicht later opnieuw open', async ({ page }) => {
  const u = new URL(page.url());
  for (const p of [
    'geboren',
    'na18',
    'naar',
    'datum',
    'reden',
    'wacht',
    'aanvraag',
    'ingebreke',
    'besluit',
    'papier',
    'besluitdatum',
    'gezag',
    'nodig',
    'einde',
    'zorg',
    'dkb',
    'alleen',
    'kosten',
    'inkomen',
  ])
    u.searchParams.delete(p);
  await page.goto(u.toString());
});

/** Let op: een woord uit de begrippenlijst (lib/woorden.ts) wordt in de browser een knop met uitleg; een zin met zo'n woord splitst dan.
 *  Kies voor vaste tekst een stuk zonder zo'n woord, anders hangt de uitkomst af van wanneer dat script klaar is. */
Then('zie ik {string}', async ({ page }, tekst: string) => {
  await expect(page.getByText(tekst).locator('visible=true').first()).toBeVisible();
});

Then('zie ik {string} niet', async ({ page }, tekst: string) => {
  await expect(page.getByText(tekst).locator('visible=true')).toHaveCount(0);
});

Then('staat in de url {string}', async ({ page }, stuk: string) => {
  await expect.poll(() => decodeURIComponent(page.url())).toContain(stuk);
});

Then('staat in de url geen {string}', async ({ page }, stuk: string) => {
  await expect.poll(() => decodeURIComponent(page.url())).not.toContain(stuk);
});

Then('is de knop {string} aangezet', async ({ page }, naam: string) => {
  await expect(knop(page, naam)).toHaveAttribute('aria-pressed', 'true');
});

Then('is de knop {string} niet aangezet', async ({ page }, naam: string) => {
  await expect(knop(page, naam)).not.toHaveAttribute('aria-pressed', 'true');
});

Then('staat in {string} de tekst {string}', async ({ page }, veld: string, tekst: string) => {
  await expect(page.getByLabel(veld, { exact: true }).locator('visible=true').first()).toHaveValue(tekst);
});
